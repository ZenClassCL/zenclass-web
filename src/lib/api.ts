import { getFirestore, collection, getDocs, doc, setDoc, deleteDoc, addDoc, getDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { GoogleAuthProvider, signInWithPopup as fbSignInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';

// In-memory cache to track last saved/retrieved states to prevent redundant Firestore writes
const writeCache = new Map<string, string>();

export async function getDocument<T = any>(col: string, id: string): Promise<T | null> {
  try {
    const docRef = doc(db, col, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const data = { id: docSnap.id, ...docSnap.data() } as T;
      // Cache locally for offline fallback
      try {
        localStorage.setItem(`zenclass_db_cache_${col}_${id}`, JSON.stringify(data));
      } catch (e) {
        // ignore quota errors
      }
      return data;
    }
    return null;
  } catch (error: any) {
    const isOfflineError = error?.message?.includes('offline') || error?.code === 'unavailable';
    if (isOfflineError) {
      console.warn(`[Offline Fallback] Fetching document ${col}/${id} from Firestore failed (client is offline). Trying local storage cache...`);
    } else {
      console.error(`Error fetching document ${col}/${id}:`, error);
    }
    
    // Attempt local storage fallback
    try {
      const localCached = localStorage.getItem(`zenclass_db_cache_${col}_${id}`);
      if (localCached) {
        console.log(`[Offline Fallback] Successfully restored ${col}/${id} from local cache.`);
        return JSON.parse(localCached) as T;
      }
    } catch (e) {
      console.warn("Failed to read from local storage fallback:", e);
    }
    return null;
  }
}

function getNormalizedSerialized(data: any): string {
  const cleaned = cleanUndefined(data);
  if (cleaned && typeof cleaned === 'object' && !Array.isArray(cleaned)) {
    const copy = { ...cleaned };
    delete copy.id;
    return JSON.stringify(copy);
  }
  return JSON.stringify(cleaned);
}

export async function getCollection<T = any>(col: string): Promise<(T & {id: string})[]> {
  try {
    const snapshot = await getDocs(collection(db, col));
    const data = snapshot.docs.map(doc => {
      const d = doc.data();
      const id = doc.id;
      // Cache the fetched data using normalized representation
      writeCache.set(`${col}/${id}`, getNormalizedSerialized(d));
      return { id, ...d } as T & {id: string};
    });
    // Cache collection locally for offline fallback
    try {
      localStorage.setItem(`zenclass_db_collection_cache_${col}`, JSON.stringify(data));
    } catch (e) {}
    return data;
  } catch (error: any) {
    const isOfflineError = error?.message?.includes('offline') || error?.code === 'unavailable';
    if (isOfflineError) {
      console.warn(`[Offline Fallback] Fetching collection ${col} from Firestore failed (client is offline). Trying local storage cache...`);
    } else {
      console.error(`Error fetching collection ${col}:`, error);
    }

    // Attempt local storage fallback
    try {
      const localCached = localStorage.getItem(`zenclass_db_collection_cache_${col}`);
      if (localCached) {
        console.log(`[Offline Fallback] Successfully restored collection ${col} from local cache.`);
        return JSON.parse(localCached) as (T & {id: string})[];
      }
    } catch (e) {
      console.warn("Failed to read collection from local storage fallback:", e);
    }
    return [];
  }
}

function cleanUndefined(obj: any): any {
  if (obj === undefined) return null;
  if (obj === null) return null;
  if (Array.isArray(obj)) {
    return obj.map(item => cleanUndefined(item));
  }
  if (typeof obj === 'object') {
    if (obj instanceof Date) {
      return obj;
    }
    const copy: any = {};
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        const val = obj[key];
        copy[key] = cleanUndefined(val);
      }
    }
    return copy;
  }
  return obj;
}

export async function saveDocument(col: string, id: string | null | undefined, data: any) {
  try {
    let cleanedData = cleanUndefined(data);
    if (cleanedData === null || cleanedData === undefined) {
      cleanedData = {};
    } else if (Array.isArray(cleanedData) || typeof cleanedData !== 'object') {
      cleanedData = { data: cleanedData };
    }

    const serialized = getNormalizedSerialized(cleanedData);

    if (id) {
      const cacheKey = `${col}/${id}`;
      // Skip setDoc if the data is exactly identical to what was last saved or retrieved
      if (writeCache.get(cacheKey) === serialized) {
        return;
      }
      
      // Update local storage cache first or simultaneously
      try {
        localStorage.setItem(`zenclass_db_cache_${col}_${id}`, JSON.stringify({ id, ...cleanedData }));
      } catch (e) {}
      
      await setDoc(doc(db, col, id), cleanedData, { merge: true });
      writeCache.set(cacheKey, serialized);
    } else {
      const docRef = await addDoc(collection(db, col), cleanedData);
      const cacheKey = `${col}/${docRef.id}`;
      writeCache.set(cacheKey, serialized);
      
      try {
        localStorage.setItem(`zenclass_db_cache_${col}_${docRef.id}`, JSON.stringify({ id: docRef.id, ...cleanedData }));
      } catch (e) {}
    }
  } catch (error: any) {
    const isOfflineError = error?.message?.includes('offline') || error?.code === 'unavailable';
    if (isOfflineError) {
      console.warn(`[Offline Fallback] Saving document to ${col} failed (client is offline). Saved in local state.`);
      if (id) {
        writeCache.set(`${col}/${id}`, getNormalizedSerialized(data));
      }
    } else {
      console.error(`Error saving document to ${col}:`, error);
      throw error;
    }
  }
}

export async function deleteDocument(col: string, id: string) {
  try {
    try {
      localStorage.removeItem(`zenclass_db_cache_${col}_${id}`);
    } catch (e) {}
    await deleteDoc(doc(db, col, id));
    writeCache.delete(`${col}/${id}`);
  } catch (error: any) {
    const isOfflineError = error?.message?.includes('offline') || error?.code === 'unavailable';
    if (isOfflineError) {
      console.warn(`[Offline Fallback] Deleting document ${id} from ${col} failed (client is offline). Removed from local cache.`);
      writeCache.delete(`${col}/${id}`);
    } else {
      console.error(`Error deleting document ${id} from ${col}:`, error);
      throw error;
    }
  }
}

export const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('https://www.googleapis.com/auth/gmail.send');
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

let cachedAccessToken: string | null = null;

export const getCachedAccessToken = () => {
  return cachedAccessToken;
};

export const setCachedAccessToken = (token: string | null) => {
  cachedAccessToken = token;
};

// Clear token on sign out
onAuthStateChanged(auth, (user) => {
  if (!user) {
    cachedAccessToken = null;
  }
});

export async function signInWithPopup(authInstance: any, providerInstance: any) {
  try {
    const result = await fbSignInWithPopup(authInstance, providerInstance);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (credential?.accessToken) {
      cachedAccessToken = credential.accessToken;
    }
    return result;
  } catch (error: any) {
    console.error("Firebase Sign-In Popup Error:", error);
    if (
      error.code === 'auth/unauthorized-domain' || 
      error.message?.includes('auth/unauthorized-domain') || 
      error.code === 'auth/api-key-not-valid'
    ) {
      const currentHost = window.location.hostname;
      const projectId = "zenclass-3a873";
      
      const friendlyMessage = `⚠️ Error de autenticación en Firebase\n\n` +
        `Código/Detalle: ${error.code || error.message}\n` +
        `1. Asegúrate de tener el dominio "${currentHost}" autorizado en tu consola de Firebase (${projectId}).\n` +
        `2. Revisa que tu API Key sea válida y esté activa en la consola.`;
      
      console.error(friendlyMessage);
      alert(friendlyMessage);
      throw new Error(`Error de autenticación: ${error.message}`);
    }
    throw error;
  }
}

export async function sendRealGmail(to: string, subject: string, htmlBody: string): Promise<boolean> {
  let token = getCachedAccessToken();

  if (!token) {
    try {
      const savedDoc = await getDocument<any>('system_state', 'gmail_sender_config');
      if (savedDoc && savedDoc.accessToken && savedDoc.expiresAt > Date.now()) {
        token = savedDoc.accessToken;
        setCachedAccessToken(token);
        console.log("Using globally linked Gmail sender account:", savedDoc.email);
      } else {
        const local = localStorage.getItem('zenclass_gmail_sender_config');
        if (local) {
          const parsed = JSON.parse(local);
          if (parsed.accessToken && parsed.expiresAt > Date.now()) {
            token = parsed.accessToken;
            setCachedAccessToken(token);
            console.log("Using locally cached Gmail sender account:", parsed.email);
          }
        }
      }
    } catch (e) {
      console.warn("Failed to retrieve persistent Gmail sender token:", e);
    }
  }

  if (!token) {
    console.warn("No real Google access token cached. Falling back to simulation.");
    return false;
  }

  try {
    const makeBody = (toEmail: string, subjectText: string, messageText: string) => {
      const str = [
        "Content-Type: text/html; charset=\"UTF-8\"\r\n",
        "MIME-Version: 1.0\r\n",
        `To: ${toEmail}\r\n`,
        `Subject: =?utf-8?B?${btoa(unescape(encodeURIComponent(subjectText)))}?=\r\n\r\n`,
        `${messageText}\r\n`
      ].join('');

      return btoa(unescape(encodeURIComponent(str)))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');
    };

    const rawMessage = makeBody(to, subject, htmlBody);

    const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        raw: rawMessage
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Failed to send real Gmail:", errText);
      return false;
    }

    console.log("Real Gmail sent successfully to:", to);
    return true;
  } catch (error) {
    console.error("Error sending real Gmail:", error);
    return false;
  }
}

export { auth, signOut, onAuthStateChanged };