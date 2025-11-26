import React, { useState, useEffect } from 'react';
import { Recipe, ViewState, CATEGORIES } from './types';
import { RecipeCard } from './components/RecipeCard';
import { RecipeForm } from './components/RecipeForm';
import { RecipeDetail } from './components/RecipeDetail';
import { Button } from './components/Button';
import { parseRecipeFromUrl } from './services/geminiService';
import { 
  Plus, 
  Search, 
  ChefHat, 
  Link as LinkIcon, 
  Share2, 
  Download, 
  Upload,
  Filter
} from 'lucide-react';

const STORAGE_KEY = 'goodtaste_recipes_v1';

export default function App() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [view, setView] = useState<ViewState>('LIST');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  
  // Search and Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [timeFilter, setTimeFilter] = useState('Todos');
  
  // Import State
  const [importUrl, setImportUrl] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  // Load recipes on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setRecipes(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load recipes", e);
      }
    }
  }, []);

  // Save recipes on change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
  }, [recipes]);

  const handleCreate = (data: Omit<Recipe, 'id' | 'createdAt'>) => {
    const newRecipe: Recipe = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: Date.now()
    };
    setRecipes([newRecipe, ...recipes]);
    setView('LIST');
  };

  const handleUpdate = (data: Omit<Recipe, 'id' | 'createdAt'>) => {
    if (!selectedRecipe) return;
    const updated: Recipe = {
      ...selectedRecipe,
      ...data
    };
    setRecipes(recipes.map(r => r.id === updated.id ? updated : r));
    setSelectedRecipe(updated);
    setView('DETAIL');
  };

  const handleDelete = (id: string) => {
    setRecipes(recipes.filter(r => r.id !== id));
    setSelectedRecipe(null);
    setView('LIST');
  };

  const handleImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsImporting(true);
    setImportError(null);
    
    try {
      const result = await parseRecipeFromUrl(importUrl);
      if (result.success && result.data) {
        const newRecipe: Recipe = {
          ...result.data,
          id: crypto.randomUUID(),
          imageUrl: result.data.imageUrl || "https://picsum.photos/800/600",
          tags: result.data.tags || [],
          category: result.data.category || "Otro",
          sourceUrl: importUrl,
          createdAt: Date.now()
        } as Recipe; 
        
        setRecipes([newRecipe, ...recipes]);
        setImportUrl('');
        setView('LIST');
        setSelectedRecipe(newRecipe);
        setView('DETAIL');
      } else {
        setImportError(result.error || "No se pudo importar la receta.");
      }
    } catch (err) {
      setImportError("Ocurrió un error inesperado.");
    } finally {
      setIsImporting(false);
    }
  };

  const exportLibrary = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(recipes));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "goodtaste_biblioteca.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const importLibrary = (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (event.target.files && event.target.files[0]) {
      fileReader.readAsText(event.target.files[0], "UTF-8");
      fileReader.onload = (e) => {
        try {
          if (e.target?.result) {
            const parsed = JSON.parse(e.target.result as string);
            // Basic validation check
            if (Array.isArray(parsed)) {
              if (confirm(`Se encontraron ${parsed.length} recetas. Esto reemplazará tu biblioteca actual. ¿Continuar?`)) {
                setRecipes(parsed);
              }
            } else {
              alert("Formato de archivo inválido.");
            }
          }
        } catch (err) {
          alert("Error al procesar el archivo.");
        }
      };
    }
  };

  // Improved Filter Logic
  const getMinutes = (timeStr: string) => parseInt(timeStr) || 0;

  const filteredRecipes = recipes.filter(r => {
    const lowerQuery = searchQuery.toLowerCase();
    
    // Search in title, tags, and ingredients
    const matchesSearch = 
      r.title.toLowerCase().includes(lowerQuery) || 
      r.tags.some(t => t.toLowerCase().includes(lowerQuery)) ||
      r.ingredients.some(i => i.item.toLowerCase().includes(lowerQuery));

    // Filter by Category
    const matchesCategory = selectedCategory === 'Todas' || r.category === selectedCategory;

    // Filter by Time (simple heuristic)
    let matchesTime = true;
    const mins = getMinutes(r.prepTime);
    if (timeFilter === '< 30 min') matchesTime = mins > 0 && mins < 30;
    if (timeFilter === '< 60 min') matchesTime = mins > 0 && mins < 60;

    return matchesSearch && matchesCategory && matchesTime;
  });

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer" 
            onClick={() => { setView('LIST'); setSelectedRecipe(null); }}
          >
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white">
              <ChefHat size={20} />
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-800">GoodTaste</span>
          </div>

          <div className="flex items-center gap-2">
            {view === 'LIST' && (
              <>
                 <label className="cursor-pointer p-2 text-slate-500 hover:text-emerald-600 transition-colors" title="Importar Biblioteca">
                    <input type="file" className="hidden" accept=".json" onChange={importLibrary} />
                    <Upload size={20} />
                 </label>
                 <button onClick={exportLibrary} className="p-2 text-slate-500 hover:text-emerald-600 transition-colors" title="Exportar Biblioteca">
                    <Download size={20} />
                 </button>
              </>
            )}
            <Button onClick={() => setView('IMPORT')} variant="secondary" className="hidden sm:flex" icon={<LinkIcon size={16} />}>
              Importar URL
            </Button>
            <Button onClick={() => { setSelectedRecipe(null); setView('CREATE'); }} icon={<Plus size={18} />}>
              Nueva Receta
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        
        {view === 'LIST' && (
          <div className="space-y-6">
            
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search Bar */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input 
                  type="text" 
                  placeholder="Buscar recetas, ingredientes, etiquetas..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none shadow-sm"
                />
              </div>
              
              {/* Filters */}
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 md:pb-0">
                 <div className="relative min-w-[140px]">
                    <select 
                      value={selectedCategory} 
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full appearance-none pl-4 pr-10 py-3 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-emerald-500 outline-none shadow-sm text-slate-700 font-medium"
                    >
                      <option value="Todas">Todas las Categorías</option>
                      {CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                    <Filter size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                 </div>

                 <div className="relative min-w-[140px]">
                    <select 
                      value={timeFilter} 
                      onChange={(e) => setTimeFilter(e.target.value)}
                      className="w-full appearance-none pl-4 pr-10 py-3 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-emerald-500 outline-none shadow-sm text-slate-700 font-medium"
                    >
                      <option value="Todos">Cualquier Tiempo</option>
                      <option value="< 30 min">Rápido (&lt; 30 min)</option>
                      <option value="< 60 min">Medio (&lt; 60 min)</option>
                    </select>
                     <Filter size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                 </div>
              </div>
            </div>

            {recipes.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
                <ChefHat size={48} className="mx-auto text-slate-300 mb-4" />
                <h3 className="text-xl font-medium text-slate-700 mb-2">Aún no hay recetas</h3>
                <p className="text-slate-500 mb-6">Comienza tu colección añadiendo una receta manualmente o importando desde una web.</p>
                <div className="flex justify-center gap-4">
                  <Button onClick={() => setView('CREATE')}>Crear Manualmente</Button>
                  <Button variant="secondary" onClick={() => setView('IMPORT')}>Importar desde URL</Button>
                </div>
              </div>
            ) : filteredRecipes.length === 0 ? (
              <div className="text-center py-12 text-slate-500">
                No se encontraron recetas que coincidan con tu búsqueda.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredRecipes.map(recipe => (
                  <RecipeCard 
                    key={recipe.id} 
                    recipe={recipe} 
                    onClick={(r) => { setSelectedRecipe(r); setView('DETAIL'); }} 
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {view === 'CREATE' && (
          <RecipeForm 
            onSubmit={handleCreate} 
            onCancel={() => setView('LIST')} 
          />
        )}

        {view === 'EDIT' && selectedRecipe && (
          <RecipeForm 
            initialData={selectedRecipe}
            onSubmit={handleUpdate} 
            onCancel={() => setView('DETAIL')} 
          />
        )}

        {view === 'DETAIL' && selectedRecipe && (
          <RecipeDetail 
            recipe={selectedRecipe}
            onBack={() => setView('LIST')}
            onEdit={() => setView('EDIT')}
            onDelete={() => handleDelete(selectedRecipe.id)}
          />
        )}

        {view === 'IMPORT' && (
          <div className="max-w-xl mx-auto mt-10">
            <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-100 text-center">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <LinkIcon size={32} />
              </div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2">Importar desde la Web</h2>
              <p className="text-slate-500 mb-8">Pega una URL de cualquier sitio de recetas, y usaremos IA para extraer y traducir los detalles por ti.</p>
              
              <form onSubmit={handleImportSubmit} className="space-y-4">
                <input 
                  type="url" 
                  required
                  value={importUrl}
                  onChange={(e) => setImportUrl(e.target.value)}
                  placeholder="https://www.allrecipes.com/recipe/..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                />
                
                {importError && (
                  <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg text-left">
                    {importError}
                  </div>
                )}

                <div className="flex gap-3">
                  <Button type="button" variant="ghost" className="flex-1" onClick={() => setView('LIST')}>Cancelar</Button>
                  <Button type="submit" className="flex-1" isLoading={isImporting}>Importar Receta</Button>
                </div>
              </form>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}