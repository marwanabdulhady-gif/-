
import React from 'react';
import { Check, Zap, Crown, Rocket } from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../constants';

interface PricingProps {
  lang: Language;
}

export const Pricing: React.FC<PricingProps> = ({ lang }) => {
  const t = TRANSLATIONS[lang];

  const plans = [
    {
      name: lang === 'ar' ? 'الأساسية' : 'Basic',
      price: lang === 'ar' ? 'مجاناً' : 'Free',
      icon: Zap,
      features: lang === 'ar' 
        ? ['5,000 حرف شهرياً', 'أصوات أساسية', 'تنزيل بصيغة MP3', 'دعم عبر المجتمع']
        : ['5,000 chars/mo', 'Basic Voices', 'MP3 Download', 'Community Support'],
      color: 'gray',
      buttonText: t.start_now
    },
    {
      name: lang === 'ar' ? 'المحترفين' : 'Pro',
      price: '$29',
      period: lang === 'ar' ? '/شهرياً' : '/mo',
      icon: Rocket,
      features: lang === 'ar'
        ? ['100,000 حرف شهرياً', 'جميع الأصوات الاحترافية', 'جودة صوت فائقة', 'دعم الأولوية', 'تنزيل بجميع الصيغ']
        : ['100,000 chars/mo', 'Pro Voices', 'High Quality', 'Priority Support', 'All Formats'],
      color: 'primary',
      popular: true,
      buttonText: t.start_now
    },
    {
      name: lang === 'ar' ? 'المؤسسات' : 'Enterprise',
      price: lang === 'ar' ? 'مخصص' : 'Custom',
      icon: Crown,
      features: lang === 'ar'
        ? ['حروف غير محدودة', 'دعم API مخصص', 'مدير حساب خاص', 'حقوق تجارية كاملة', 'تدريب الفريق']
        : ['Unlimited chars', 'Custom API', 'Account Manager', 'Commercial Rights', 'Team Training'],
      color: 'emerald',
      buttonText: t.contact_us
    }
  ];

  return (
    <div className="py-8 animate-in zoom-in-95 duration-500">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-4">{t.pricing_title}</h1>
        <p className="text-xl text-gray-500 dark:text-gray-400">{t.pricing_desc}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((plan) => (
          <div 
            key={plan.name}
            className={`
              relative bg-white dark:bg-gray-900 rounded-3xl p-8 border-2 flex flex-col transition-all duration-300
              ${plan.popular 
                ? 'border-primary-600 dark:border-primary-500 scale-105 shadow-2xl shadow-primary-100 dark:shadow-none z-10' 
                : 'border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 shadow-sm dark:shadow-none'}
            `}
          >
            {plan.popular && (
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-primary-600 text-white text-xs font-bold px-4 py-1 rounded-full uppercase tracking-widest shadow-lg">
                Popular
              </div>
            )}

            <div className="mb-8">
              <div className={`
                w-14 h-14 rounded-2xl flex items-center justify-center mb-6
                ${plan.color === 'primary' 
                  ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400' 
                  : plan.color === 'emerald' 
                    ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' 
                    : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}
              `}>
                <plan.icon size={28} />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{plan.name}</h2>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold text-gray-900 dark:text-white">{plan.price}</span>
                {plan.period && <span className="text-gray-500 dark:text-gray-400 font-medium">{plan.period}</span>}
              </div>
            </div>

            <div className="flex-1 space-y-4 mb-10">
              {plan.features.map((feature) => (
                <div key={feature} className="flex items-center gap-3 text-gray-600 dark:text-gray-300 font-medium">
                  <div className="w-5 h-5 bg-emerald-50 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center flex-shrink-0">
                    <Check size={12} strokeWidth={3} />
                  </div>
                  <span>{feature}</span>
                </div>
              ))}
            </div>

            <button className={`
              w-full py-4 rounded-2xl font-bold transition-all
              ${plan.color === 'primary' 
                ? 'bg-primary-600 text-white shadow-lg shadow-primary-200 dark:shadow-none hover:bg-primary-700' 
                : 'bg-white dark:bg-transparent text-gray-900 dark:text-white border-2 border-gray-100 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800'}
            `}>
              {plan.buttonText}
            </button>
          </div>
        ))}
      </div>

      <div className="mt-20 p-10 bg-primary-900 dark:bg-gray-900 border border-primary-800 dark:border-gray-800 rounded-[3rem] text-center text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-64 h-64 bg-primary-800 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl opacity-50"></div>
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-primary-500 rounded-full translate-x-1/2 translate-y-1/2 blur-3xl opacity-20"></div>
        
        <h2 className="text-3xl font-bold mb-4 relative z-10">{t.custom_needs}</h2>
        <p className="text-primary-200 mb-8 max-w-2xl mx-auto relative z-10">{t.custom_desc}</p>
        <button className="px-10 py-4 bg-white text-primary-900 rounded-2xl font-bold hover:bg-primary-50 transition-all relative z-10 shadow-xl">
          {t.talk_to_us}
        </button>
      </div>
    </div>
  );
};
