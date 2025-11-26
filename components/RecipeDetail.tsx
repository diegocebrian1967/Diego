import React from 'react';
import { Recipe } from '../types';
import { Button } from './Button';
import { Clock, Users, ArrowLeft, Edit2, Trash2, ExternalLink, Tag } from 'lucide-react';

interface RecipeDetailProps {
  recipe: Recipe;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export const RecipeDetail: React.FC<RecipeDetailProps> = ({ recipe, onBack, onEdit, onDelete }) => {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <button onClick={onBack} className="text-slate-500 hover:text-slate-800 flex items-center gap-2 font-medium">
          <ArrowLeft size={20} /> Volver a la Biblioteca
        </button>
        <div className="flex gap-2">
           <Button variant="secondary" onClick={onEdit} icon={<Edit2 size={16} />}>Editar</Button>
           <Button variant="danger" onClick={() => {
             if(confirm('¿Estás seguro de que quieres eliminar esta receta?')) onDelete();
           }} icon={<Trash2 size={16} />}>Eliminar</Button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden">
        <div className="h-64 md:h-80 w-full relative">
          <img src={recipe.imageUrl} alt={recipe.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          <div className="absolute top-6 left-6">
             <span className="px-3 py-1 bg-white/20 backdrop-blur-md text-white border border-white/30 rounded-full text-sm font-medium">
               {recipe.category || 'General'}
             </span>
          </div>
          <div className="absolute bottom-0 left-0 p-6 md:p-8 text-white">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">{recipe.title}</h1>
            <div className="flex items-center gap-6 text-sm font-medium">
              <span className="flex items-center gap-2"><Clock size={18} /> {recipe.prepTime}</span>
              <span className="flex items-center gap-2"><Users size={18} /> {recipe.servings}</span>
              {recipe.sourceUrl && (
                <a href={recipe.sourceUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-emerald-300 hover:text-emerald-100 underline decoration-emerald-300/50">
                   <ExternalLink size={16} /> Fuente
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-8">
          {/* Ingredients Column */}
          <div className="bg-slate-50 p-6 rounded-xl h-fit">
            <h3 className="text-lg font-bold text-slate-800 mb-4 border-b border-slate-200 pb-2">Ingredientes</h3>
            <ul className="space-y-3">
              {recipe.ingredients.map((ing, idx) => (
                <li key={idx} className="flex justify-between items-start text-sm">
                  <span className="font-medium text-slate-800">{ing.item}</span>
                  <span className="text-slate-500 text-right whitespace-nowrap ml-4">{ing.amount}</span>
                </li>
              ))}
            </ul>
             <div className="mt-8">
               <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1"><Tag size={12}/> Etiquetas</h4>
               <div className="flex flex-wrap gap-2">
                 {recipe.tags.map(tag => (
                   <span key={tag} className="px-2 py-1 bg-white border border-slate-200 rounded-md text-xs font-medium text-slate-600">
                     {tag}
                   </span>
                 ))}
                 {recipe.tags.length === 0 && <span className="text-slate-400 text-xs italic">Sin etiquetas</span>}
               </div>
             </div>
          </div>

          {/* Instructions Column */}
          <div>
            <h3 className="text-lg font-bold text-slate-800 mb-4 border-b border-slate-200 pb-2">Preparación</h3>
            <div className="space-y-6">
              {recipe.instructions.map((step, idx) => (
                <div key={idx} className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-sm">
                    {idx + 1}
                  </div>
                  <p className="text-slate-600 leading-relaxed mt-1">{step}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};