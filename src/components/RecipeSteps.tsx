import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface RecipeStepsProps {
  steps: string[];
}

export default function RecipeSteps({ steps }: RecipeStepsProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const { t } = useTranslation();

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="bg-base-100 rounded-2xl border border-base-200 shadow-sm overflow-hidden flex flex-col h-full min-h-[300px]">
      {/* Header / Progress */}
      <div className="bg-base-200/50 p-4 border-b border-base-200">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-base-content/60">
            {t('recipe.steps')}
          </span>
          <span className="text-xs font-bold text-primary">
            {currentStep + 1} / {steps.length}
          </span>
        </div>
        <div className="w-full bg-base-200 rounded-full h-2">
          <div 
            className="bg-primary h-2 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Step Content */}
      <div className="flex-grow p-8 flex items-center justify-center text-center">
        <div className="max-w-lg animate-fade-in key-{currentStep}">
          <h3 className="text-2xl font-display font-bold mb-4 text-secondary">
            {t('recipe.step_title', { number: currentStep + 1 })}
          </h3>
          <p className="text-lg leading-relaxed text-base-content/80">
            {steps[currentStep]}
          </p>
        </div>
      </div>

      {/* Navigation Controls */}
      <div className="p-4 bg-base-100 border-t border-base-200 flex justify-between items-center">
        <button 
          onClick={handlePrev}
          disabled={currentStep === 0}
          className="btn btn-ghost gap-2 disabled:opacity-20"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('common.prev') || 'Zpět'}
        </button>

        <div className="flex gap-1">
          {steps.map((_, idx) => (
            <div 
              key={idx}
              className={`w-2 h-2 rounded-full transition-all ${
                idx === currentStep ? 'bg-primary scale-125' : 'bg-base-300'
              }`}
            />
          ))}
        </div>

        <button 
          onClick={handleNext}
          disabled={currentStep === steps.length - 1}
          className={`btn gap-2 ${currentStep === steps.length - 1 ? 'btn-disabled opacity-20' : 'btn-primary text-white'}`}
        >
          {t('common.next') || 'Další'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
