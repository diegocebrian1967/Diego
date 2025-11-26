import React from 'react';
import { Recipe } from '../types';
import { Clock, Users, ChevronRight } from 'lucide-react';

interface RecipeCardProps {
  recipe: Recipe;
  onClick: (recipe: Recipe) => void;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, onClick }) => {
  return (
    <div 
      onClick={() => onClick(recipe)}
      className="group bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden cursor-pointer hover:shadow-md transition-all duration-300 flex flex-col h-full"
    >
      <div className="relative h-48 overflow-hidden">
        <img 
          src={recipe.imageUrl || "https://picsum.photos/400/300"} 
          alt={recipe.title}
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-slate-700 text-xs font-bold px-2 py-1 rounded-md shadow-sm">
          {recipe.category || 'Receta'}
        </div>
      </div>
      
      <div className="p-5 flex-1 flex flex-col">
        <div className="mb-2 flex flex-wrap gap-2">
          {recipe.tags.slice(0, 3).map((tag, idx) => (
            <span key={idx} className="text-[10px] uppercase tracking-wider font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
              {tag}
            </span>
          ))}
        </div>
        
        <h3 className="text-lg font-bold text-slate-800 mb-2 line-clamp-1">{recipe.title}</h3>
        <p className="text-slate-500 text-sm line-clamp-2 mb-4 flex-1">{recipe.description}</p>
        
        <div className="flex items-center justify-between text-xs text-slate-400 border-t border-slate-100 pt-3">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Clock size={14} /> {recipe.prepTime}
            </span>
            <span className="flex items-center gap-1">
              <Users size={14} /> {recipe.servings}
            </span>
          </div>
          <ChevronRight size={16} className="text-slate-300 group-hover:text-emerald-500 transition-colors" />
        </div>
      </div>
    </div>
  );
};