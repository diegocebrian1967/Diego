import React, { useState, useEffect } from 'react';
import { Recipe, Ingredient, CATEGORIES } from '../types';
import { Button } from './Button';
import { Plus, Trash2, Save, X } from 'lucide-react';

interface RecipeFormProps {
  initialData?: Partial<Recipe>;
  onSubmit: (data: Omit<Recipe, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
}

export const RecipeForm: React.FC<RecipeFormProps> = ({ initialData, onSubmit, onCancel }) => {
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [prepTime, setPrepTime] = useState(initialData?.prepTime || '');
  const [servings, setServings] = useState(initialData?.servings || '');
  const [imageUrl, setImageUrl] = useState(initialData?.imageUrl || '');
  const [category, setCategory] = useState(initialData?.category || 'Otro');
  
  const [ingredients, setIngredients] = useState<Ingredient[]>(
    initialData?.ingredients || [{ item: '', amount: '' }]
  );
  
  const [instructions, setInstructions] = useState<string[]>(
    initialData?.instructions || ['']
  );

  const [tags, setTags] = useState<string>(initialData?.tags?.join(', ') || '');

  const handleAddIngredient = () => {
    setIngredients([...ingredients, { item: '', amount: '' }]);
  };

  const handleRemoveIngredient = (index: number) => {
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const handleIngredientChange = (index: number, field: keyof Ingredient, value: string) => {
    const newIngredients = [...ingredients];
    newIngredients[index] = { ...newIngredients[index], [field]: value };
    setIngredients(newIngredients);
  };

  const handleAddInstruction = () => {
    setInstructions([...instructions, '']);
  };

  const handleRemoveInstruction = (index: number) => {
    setInstructions(instructions.filter((_, i) => i !== index));
  };

  const handleInstructionChange = (index: number, value: string) => {
    const newInstructions = [...instructions];
    newInstructions[index] = value;
    setInstructions(newInstructions);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanIngredients = ingredients.filter(i => i.item.trim() !== '');
    const cleanInstructions = instructions.filter(i => i.trim() !== '');
    
    onSubmit({
      title,
      description,
      prepTime,
      servings,
      category,
      imageUrl: imageUrl || `https://picsum.photos/seed/${Math.random()}/800/600`,
      ingredients: cleanIngredients,
      instructions: cleanInstructions,
      tags: tags.split(',').map(t => t.trim()).filter(t => t !== '')
    });
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl mx-auto bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
        <h2 className="text-xl font-bold text-slate-800">{initialData ? 'Editar Receta' : 'Nueva Receta'}</h2>
        <Button type="button" variant="ghost" onClick={onCancel}><X size={20} /></Button>
      </div>
      
      <div className="p-6 space-y-6">
        {/* Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="col-span-full">
            <label className="block text-sm font-medium text-slate-700 mb-1">Título de la Receta</label>
            <input 
              required
              type="text" 
              value={title} 
              onChange={e => setTitle(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
              placeholder="ej. Tarta de Manzana"
            />
          </div>
          
          <div className="col-span-full">
            <label className="block text-sm font-medium text-slate-700 mb-1">Descripción</label>
            <textarea 
              rows={2}
              value={description} 
              onChange={e => setDescription(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
              placeholder="Una descripción breve y apetitosa..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Tiempo de Preparación</label>
            <input 
              type="text" 
              value={prepTime} 
              onChange={e => setPrepTime(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              placeholder="ej. 45 mins"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Porciones</label>
            <input 
              type="text" 
              value={servings} 
              onChange={e => setServings(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              placeholder="ej. 4 personas"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Categoría</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white"
            >
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
             <label className="block text-sm font-medium text-slate-700 mb-1">URL de Imagen</label>
            <input 
              type="url" 
              value={imageUrl} 
              onChange={e => setImageUrl(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              placeholder="https://ejemplo.com/imagen.jpg"
            />
          </div>

           <div className="col-span-full">
             <label className="block text-sm font-medium text-slate-700 mb-1">Etiquetas (separadas por coma)</label>
            <input 
              type="text" 
              value={tags} 
              onChange={e => setTags(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              placeholder="Desayuno, Saludable, Rápido"
            />
          </div>
        </div>

        {/* Ingredients */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium text-slate-700">Ingredientes</label>
          </div>
          <div className="space-y-2">
            {ingredients.map((ing, idx) => (
              <div key={idx} className="flex gap-2">
                <input 
                  type="text" 
                  value={ing.amount} 
                  onChange={e => handleIngredientChange(idx, 'amount', e.target.value)}
                  className="w-1/3 px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                  placeholder="Cantidad"
                />
                <input 
                  type="text" 
                  value={ing.item} 
                  onChange={e => handleIngredientChange(idx, 'item', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                  placeholder="Ingrediente"
                />
                <button 
                  type="button" 
                  onClick={() => handleRemoveIngredient(idx)}
                  className="text-slate-400 hover:text-red-500 p-2"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
            <Button type="button" variant="secondary" onClick={handleAddIngredient} className="w-full mt-2 text-sm" icon={<Plus size={16} />}>
              Añadir Ingrediente
            </Button>
          </div>
        </div>

        {/* Instructions */}
        <div>
           <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium text-slate-700">Instrucciones</label>
          </div>
          <div className="space-y-2">
            {instructions.map((inst, idx) => (
              <div key={idx} className="flex gap-2 items-start">
                <span className="mt-3 text-xs font-bold text-slate-400 w-6 text-center">{idx + 1}</span>
                <textarea 
                  rows={2}
                  value={inst} 
                  onChange={e => handleInstructionChange(idx, e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
                  placeholder="Siguiente paso..."
                />
                 <button 
                  type="button" 
                  onClick={() => handleRemoveInstruction(idx)}
                  className="text-slate-400 hover:text-red-500 p-2 mt-1"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
             <Button type="button" variant="secondary" onClick={handleAddInstruction} className="w-full mt-2 text-sm" icon={<Plus size={16} />}>
              Añadir Paso
            </Button>
          </div>
        </div>
      </div>

      <div className="p-6 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" icon={<Save size={18} />}>Guardar Receta</Button>
      </div>
    </form>
  );
};