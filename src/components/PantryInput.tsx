import React, { useState, useRef } from "react";
import { Plus, ListPlus, Tag, Camera, Loader2 } from "lucide-react";
import { usePantryStore } from "../stores/usePantryStore";
import { useToastStore } from "../stores/useToastStore";
import { useTranslation } from "react-i18next";
import { supabase } from "../lib/supabase";

export const pantryCategories = [
  { id: "zelenina", label: "Zelenina", icon: "🥦" },
  { id: "ovoce", label: "Ovoce", icon: "🍎" },
  { id: "maso", label: "Maso", icon: "🥩" },
  { id: "mlecne", label: "Mléčné výrobky", icon: "🧀" },
  { id: "pecivo", label: "Pečivo", icon: "🥖" },
  { id: "spiz", label: "Trvanlivé / Spíž", icon: "🥫" },
  { id: "ostatni", label: "Ostatní", icon: "📦" },
];

/**
 * Komponenta pro přidání nové suroviny do spíže.
 */
export default function PantryInput() {
  const [inputValue, setInputValue] = useState("");
  const [category, setCategory] = useState("ostatni");
  const [isBulk, setIsBulk] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addItem = usePantryStore((state) => state.addItem);
  const bulkAddItems = usePantryStore((state) => state.addItems);
  const addToast = useToastStore((state) => state.addToast);
  const { t } = useTranslation();

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    setIsBulk(true); // Switch to bulk mode to show results

    try {
      // Convert image to base64
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64 = reader.result as string;

        const { data, error } = await supabase.functions.invoke(
          "analyze-pantry-image",
          {
            body: { image: base64 },
          },
        );

        if (error) throw error;
        if (data.ingredients) {
          setInputValue(data.ingredients.join(", "));
          addToast(
            "Suroviny byly rozpoznány. Před přidáním je prosím zkontrolujte.",
            "info",
          );
        }
      };
    } catch (error: any) {
      console.error("Chyba při analýze:", error);
      addToast("Nepodařilo se rozpoznat suroviny z fotky.", "error");
    } finally {
      setIsAnalyzing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    setIsSubmitting(true);
    try {
      if (isBulk) {
        const ingredients = inputValue
          .split(/[,\n]/)
          .map((item) => item.trim())
          .filter((item) => item.length > 0);

        if (ingredients.length > 0) {
          await bulkAddItems(ingredients);
        }
      } else {
        await addItem(inputValue.trim(), undefined, undefined, category);
      }

      setInputValue("");
    } catch (error) {
      console.error("Chyba při přidávání:", error);
      addToast(t("common.error") || "Chyba", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto mb-8">
      <div className="flex flex-col md:flex-row justify-center items-center gap-4 mb-6">
        <div className="join bg-base-200 p-1 rounded-2xl order-2 md:order-1">
          <button
            type="button"
            className={`join-item btn btn-sm rounded-xl px-6 ${!isBulk ? "btn-primary text-white shadow-md" : "btn-ghost"}`}
            onClick={() => setIsBulk(false)}
          >
            <Plus className="w-4 h-4" /> Jednotlivě
          </button>
          <button
            type="button"
            className={`join-item btn btn-sm rounded-xl px-6 ${isBulk ? "btn-primary text-white shadow-md" : "btn-ghost"}`}
            onClick={() => setIsBulk(true)}
          >
            <ListPlus className="w-4 h-4" /> Hromadně
          </button>
        </div>

        <div className="order-1 md:order-2">
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            ref={fileInputRef}
            onChange={handleImageUpload}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isAnalyzing}
            className={`btn btn-circle btn-secondary text-white shadow-lg transition-all hover:scale-110 ${isAnalyzing ? "animate-pulse" : ""}`}
            title="Vyfotit spíž"
          >
            {isAnalyzing ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : (
              <Camera className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 animate-fade-in">
        {!isBulk ? (
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-grow relative">
              <input
                type="text"
                placeholder="Název suroviny (např. Cibule)"
                className="input input-bordered w-full h-14 bg-base-100 shadow-sm focus:input-primary rounded-2xl pl-4 font-medium"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
            <div className="md:w-56 shrink-0">
              <div className="relative">
                <Tag className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40" />
                <select
                  className="select select-bordered w-full h-14 bg-base-100 shadow-sm focus:select-primary rounded-2xl pl-10 font-medium appearance-none"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  disabled={isSubmitting}
                >
                  {pantryCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.icon} {cat.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="btn btn-primary h-14 px-8 text-white font-bold rounded-2xl shadow-lg hover:shadow-primary/20 shrink-0"
              disabled={isSubmitting || !inputValue.trim()}
            >
              {isSubmitting ? (
                <span className="loading loading-spinner loading-sm"></span>
              ) : (
                <Plus className="w-6 h-6" />
              )}
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <textarea
              placeholder="Zadejte suroviny oddělené čárkou nebo novým řádkem (např. Mléko, Mouka, Vejce...)"
              className="textarea textarea-bordered w-full min-h-[120px] bg-base-100 shadow-sm focus:textarea-primary rounded-2xl p-4 text-lg"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={isSubmitting}
            />
            <button
              type="submit"
              className="btn btn-primary btn-block h-14 text-white font-bold rounded-2xl shadow-lg hover:shadow-primary/20"
              disabled={isSubmitting || !inputValue.trim()}
            >
              {isSubmitting ? (
                <span className="loading loading-spinner loading-sm"></span>
              ) : (
                <>
                  <ListPlus className="w-5 h-5 mr-2" /> Přidat vše
                </>
              )}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}