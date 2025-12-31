import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { GoogleGenerativeAI } from "https://esm.sh/@google/generative-ai@0.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.7";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { ingredients, preferences, language = "cs" } = await req.json();

    if (
      !ingredients ||
      !Array.isArray(ingredients) ||
      ingredients.length === 0
    ) {
      throw new Error("Seznam surovin je prázdný.");
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // 1. Jednoduchý cache mechanismus pomocí hashe vstupu
    const sortedIngredients = [...ingredients].sort().join(",");
    const cacheKey = btoa(
      `${sortedIngredients}|${preferences || ""}|${language}`,
    );

    const { data: cachedRecipe } = await supabase
      .from("recipe_cache")
      .select("content")
      .eq("id", cacheKey)
      .single();

    if (cachedRecipe) {
      return new Response(JSON.stringify(cachedRecipe.content), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) throw new Error("GEMINI_API_KEY není nastaven.");

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const dietContext = preferences
      ? `Uživatel má tyto preference: ${preferences}. Přizpůsob tomu recept.`
      : "";

    const prompt = `
      Jsi profesionální šéfkuchař. Uživatel má ve spíži tyto suroviny: ${ingredients.join(", ")}.
      ${dietContext}
      Vymysli JEDEN nejlepší možný recept. NEMUSÍŠ použít vše.
      Vrať POUZE validní JSON v tomto jazyce: ${language === "cs" ? "Čeština" : "English"}.
      
      STRUKTURA JSON:
      {
        "title": "Název",
        "description": "Popis",
        "cookingTimeMinutes": 30,
        "difficulty": "Easy" | "Medium" | "Hard",
        "servings": 2,
        "macrosPerServing": {"calories": 500, "protein": 30, "carbs": 50, "fat": 20},
        "ingredients": [{"name": "Surovina", "amount": 200, "unit": "g", "originalText": "200g suroviny"}],
        "steps": ["Krok 1"]
      }
    `;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const cleanedText = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();
    const recipeData = JSON.parse(cleanedText);

    // 2. Uložení do cache
    await supabase.from("recipe_cache").insert({
      id: cacheKey,
      content: recipeData,
      ingredients: ingredients,
    });

    return new Response(JSON.stringify(recipeData), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});
