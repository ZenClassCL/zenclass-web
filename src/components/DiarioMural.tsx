import React, { useState } from 'react';
import { DiarioMuralPost } from '../types';
import { 
  Pin, 
  Heart, 
  Plus, 
  Trash2, 
  Calendar, 
  User, 
  Tag, 
  Eye, 
  Search, 
  Image as ImageIcon,
  MessageSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DiarioMuralProps {
  posts: DiarioMuralPost[];
  setPosts: React.Dispatch<React.SetStateAction<DiarioMuralPost[]>>;
  activeRole: string;
  currentUserId: string;
  currentUserName: string;
}

export default function DiarioMural({
  posts,
  setPosts,
  activeRole,
  currentUserId,
  currentUserName
}: DiarioMuralProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<'Anuncio' | 'Evento' | 'Deportes' | 'Taller' | 'Urgente'>('Anuncio');
  const [imageUrl, setImageUrl] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');

  const categories = ['Todos', 'Anuncio', 'Evento', 'Deportes', 'Taller', 'Urgente'];

  // Unsplash preset illustration photos to choose from
  const presetImages = [
    { name: 'Fútbol / Deportes', url: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=500&auto=format&fit=crop&q=60' },
    { name: 'Talleres / Ciencia', url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=500&auto=format&fit=crop&q=60' },
    { name: 'Arte / Gala', url: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=500&auto=format&fit=crop&q=60' },
    { name: 'Lectura / Academia', url: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=500&auto=format&fit=crop&q=60' },
    { name: 'Celebración / Evento', url: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=500&auto=format&fit=crop&q=60' }
  ];

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) {
      alert('Por favor complete todos los datos requeridos.');
      return;
    }

    const newPost: DiarioMuralPost = {
      id: `POST-${Math.floor(100 + Math.random() * 900)}`,
      title,
      content,
      category,
      authorName: currentUserName || 'Coordinador ZenClass',
      authorRole: activeRole,
      date: new Date().toISOString().split('T')[0],
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=500&auto=format&fit=crop&q=60',
      likes: 0,
      likedBy: []
    };

    setPosts(prev => [newPost, ...prev]);
    setTitle('');
    setContent('');
    setCategory('Anuncio');
    setImageUrl('');
    setShowAddForm(false);
    alert('🎉 ¡Anuncio publicado en el Diario Mural Escolar con éxito!');
  };

  const handleToggleLike = (postId: string) => {
    setPosts(prev => prev.map(post => {
      if (post.id !== postId) return post;
      const alreadyLiked = (post.likedBy || []).includes(currentUserId);
      const updatedLikes = alreadyLiked ? post.likes - 1 : post.likes + 1;
      const updatedLikedBy = alreadyLiked 
        ? (post.likedBy || []).filter(uid => uid !== currentUserId)
        : [...(post.likedBy || []), currentUserId];

      return {
        ...post,
        likes: updatedLikes,
        likedBy: updatedLikedBy
      };
    }));
  };

  const handleDeletePost = (id: string) => {
    if (window.confirm('¿Está seguro de eliminar de forma permanente esta publicación del Diario Mural?')) {
      setPosts(prev => prev.filter(post => post.id !== id));
    }
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'Urgente': return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'Deportes': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Taller': return 'bg-sky-100 text-sky-800 border-sky-200';
      case 'Evento': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const isEditor = ['Sostenedor', 'Director', 'UTP', 'Profesor'].includes(activeRole);

  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          post.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          post.authorName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'Todos' || post.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6" id="module-diario-mural">
      
      {/* Banner Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white p-5 rounded-xl border border-slate-205 shadow-3xs">
        <div>
          <h2 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Pin className="w-5 h-5 text-indigo-600 rotate-45" /> 
            Diario Mural Escolar Digital
          </h2>
          <p className="text-slate-500 text-xs">
            Un espacio informativo mural libre, dinámico y comunitario para actividades, eventos, talleres interescolares y avisos de interés de la comunidad.
          </p>
        </div>
        {isEditor && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 font-bold text-xs text-white rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" /> Publicar en el Mural
          </button>
        )}
      </div>

      {showAddForm && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-5 border border-indigo-150 rounded-xl space-y-4 shadow-sm text-slate-800 text-xs"
        >
          <div className="flex justify-between items-center border-b pb-2">
            <h3 className="font-extrabold text-slate-900 text-sm">📌 Crear Publicación Mural</h3>
            <button 
              type="button" 
              onClick={() => setShowAddForm(false)} 
              className="text-slate-400 hover:text-slate-655 font-bold"
            >
              Cerrar
            </button>
          </div>

          <form onSubmit={handleCreatePost} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Título de la Publicación *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Inscripciones abiertas Club Ciencias"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full bg-slate-50 border rounded p-2 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Categoría del Mural Escolar *</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value as any)}
                  className="w-full bg-slate-100 border rounded p-2 focus:bg-white focus:outline-none font-bold"
                >
                  <option value="Anuncio">📢 Anuncio General</option>
                  <option value="Evento">🎈 Evento Escolar</option>
                  <option value="Deportes">🏆 Deportes y Logros</option>
                  <option value="Taller">📚 Taller de Libre Elección</option>
                  <option value="Urgente">🚨 Alerta del Estudiantado</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-705 mb-1">Elegir Imagen Ilustrativa (Unsplash Preset)</label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {presetImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setImageUrl(img.url)}
                    className={`border p-1.5 rounded-lg text-left relative overflow-hidden transition-all group ${
                      imageUrl === img.url ? 'border-indigo-600 ring-2 ring-indigo-650' : 'border-slate-200 hover:border-slate-350'
                    }`}
                  >
                    <img src={img.url} alt={img.name} className="w-full h-12 object-cover rounded-md mb-1" />
                    <span className="text-[9px] font-semibold text-slate-600 block truncate">{img.name}</span>
                  </button>
                ))}
              </div>
              <div className="mt-2 text-[10px] text-slate-450 italic">
                * O copie un enlace de imagen personalizado abajo:
              </div>
              <input
                type="text"
                placeholder="https://..."
                value={imageUrl}
                onChange={e => setImageUrl(e.target.value)}
                className="w-full bg-slate-50 border rounded p-2 mt-1 focus:bg-white focus:outline-none focus:ring-1"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Cuerpo / Mensaje de la Publicación *</label>
              <textarea
                required
                rows={4}
                placeholder="Escribe un lindo mensaje para el diario mural. Puedes incluir fechas, salas, organizadores..."
                value={content}
                onChange={e => setContent(e.target.value)}
                className="w-full bg-slate-50 border rounded p-2 focus:bg-white focus:outline-none leading-relaxed"
              />
            </div>

            <div className="flex justify-end gap-2 border-t pt-2 text-xs">
              <button
                type="button" onClick={() => setShowAddForm(false)}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 font-bold rounded-lg cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-lg cursor-pointer"
              >
                Publicar Ahora
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Filter and Search Controls */}
      <div className="bg-slate-50 border p-3 rounded-xl flex flex-wrap gap-3 items-center justify-between text-xs text-slate-800">
        <div className="relative flex-grow max-w-xs">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar en el mural..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="bg-white border rounded-lg pl-9 pr-4 py-1.5 w-full focus:outline-none focus:ring-1 text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                selectedCategory === cat 
                  ? 'bg-slate-900 border-slate-900 text-white shadow-3xs' 
                  : 'bg-white hover:bg-slate-150 border-slate-201 text-slate-650'
              }`}
            >
              {cat === 'Todos' ? '🌐 Todos' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Board Posts */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {filteredPosts.map(post => {
            const hasLiked = (post.likedBy || []).includes(currentUserId);
            return (
              <motion.div
                layout
                key={post.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-2xl border border-slate-205 overflow-hidden flex flex-col justify-between hover:shadow-md transition-all group relative"
              >
                <div>
                  <img 
                    src={post.imageUrl || 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=500&auto=format&fit=crop&q=60'} 
                    alt={post.title} 
                    className="w-full h-44 object-cover border-b group-hover:scale-102 transition-transform duration-305"
                    referrerPolicy="no-referrer"
                  />
                  
                  <div className="p-4 space-y-3 text-xs text-slate-800">
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-0.5 rounded text-[10.5px] font-black uppercase tracking-wide border ${getCategoryColor(post.category)}`}>
                        {post.category}
                      </span>
                      <span className="flex items-center text-slate-400 text-[10.5px] font-mono">
                        <Calendar className="w-3 h-3 mr-1" /> {post.date}
                      </span>
                    </div>

                    <h3 className="font-extrabold text-slate-900 text-sm leading-snug tracking-tight">
                      {post.title}
                    </h3>
                    <p className="text-slate-600 leading-relaxed font-sans text-xs break-words">
                      {post.content}
                    </p>
                  </div>
                </div>

                <div className="p-4 border-t border-slate-100 bg-slate-50/55 flex justify-between items-center text-xs">
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-xs font-black">
                      👤
                    </div>
                    <div>
                      <span className="font-bold text-slate-800 block text-[10px] leading-tight max-w-[120px] truncate">{post.authorName}</span>
                      <span className="text-[8.5px] text-slate-450 font-mono tracking-tight uppercase leading-none block">{post.authorRole}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* Delete button (Admin or same author) */}
                    {(isEditor || post.authorName.toLowerCase() === currentUserName?.toLowerCase()) && (
                      <button
                        onClick={() => handleDeletePost(post.id)}
                        className="text-slate-400 hover:text-rose-600 p-1 rounded-lg cursor-pointer transition-colors"
                        title="Eliminar Publicación"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}

                    {/* Like button */}
                    <button
                      onClick={() => handleToggleLike(post.id)}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold border transition-all cursor-pointer ${
                        hasLiked 
                          ? 'bg-rose-50 text-rose-600 border-rose-100' 
                          : 'bg-white hover:bg-rose-50 border-slate-200 text-slate-500 hover:text-rose-600'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${hasLiked ? 'fill-current text-rose-600' : ''}`} />
                      <span className="font-mono text-[11px] font-black">{post.likes}</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredPosts.length === 0 && (
          <div className="col-span-full py-12 border-2 border-dashed rounded-xl bg-slate-50/50 text-center text-slate-400 text-xs">
            No hay publicaciones en el Diario Mural que correspondan a su criterio.
          </div>
        )}
      </div>
    </div>
  );
}
