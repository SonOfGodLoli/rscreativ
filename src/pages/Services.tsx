import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Printer, 
  Palette, 
  PartyPopper, 
  Sparkles, 
  Filter,
  ArrowRight,
  CheckCircle,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';

import {
  containerVariants,
  itemVariants,
  viewportConfig,
} from '@/animations/variants';

import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import PageTransition from '@/components/ui/PageTransition';
import CmsSections from '@/components/cms/CmsSections';
import Seo from '@/components/Seo';
import { getServices } from '@/services/api';
import type { Service } from '@/services/api';

const categories = [
  { id: 'all', name: 'Todos', icon: Filter },
  { id: 'impresion', name: 'Impresión', icon: Printer },
  { id: 'diseno', name: 'Diseño', icon: Palette },
  { id: 'celebraciones', name: 'Celebraciones', icon: PartyPopper },
  { id: 'personalizados', name: 'Personalizados', icon: Sparkles },
];

const mainCategories = [
  {
    id: 'impresion',
    icon: Printer,
    title: 'Impresión',
    description: 'Impresión de alta calidad para todos tus materiales publicitarios.',
    color: 'from-[#9a171c] to-[#9a171c]',
    features: ['Banner', 'Volante', 'Tarjetas', 'Stickers', 'Vinil', 'Vinil sobre Foam'],
  },
  {
    id: 'diseno',
    icon: Palette,
    title: 'Diseño',
    description: 'Diseños profesionales que comunican la esencia de tu marca.',
    color: 'from-[#b24940] to-[#b24940]',
    features: ['Tarjetas', 'Hang Tags', 'Volantes', 'Logos', 'Post para Redes', 'Banner', 'Invitaciones Video', 'Invitaciones Web'],
  },
  {
    id: 'celebraciones',
    icon: PartyPopper,
    title: 'Celebraciones',
    description: 'Acabados especiales para tus eventos más importantes.',
    color: 'from-[#eb9192] to-[#eb9192]',
    features: ['Puertas', 'Circulares', 'Cilindros', 'Torteros', 'Troquelado'],
  },
  {
    id: 'personalizados',
    icon: Sparkles,
    title: 'Personalizados',
    description: 'Productos personalizados con técnicas especializadas.',
    color: 'from-[#9a171c] to-[#b24940]',
    features: ['Estampado DTF', 'Sublimación', 'Llaveros', 'Imanes', 'Serigrafía', 'Lanyard', 'Tarjetas PVC'],
  },
];

const subServices: Record<string, { title: string; description: string }[]> = {
  impresion: [
    { title: 'Impresión de Banner', description: 'Banners publicitarios de alta calidad para eventos y campañas.' },
    { title: 'Impresión de Volante', description: 'Volantes promocionales con acabado profesional.' },
    { title: 'Impresión de Tarjetas', description: 'Tarjetas de presentación y comerciales premium.' },
    { title: 'Impresión de Stickers', description: 'Stickers personalizados en diversos materiales.' },
    { title: 'Impresión en Vinil', description: 'Vinil de alta resistencia para rotulación exterior.' },
    { title: 'Vinil sobre Foam', description: 'Vinil montado sobre foam para señalización.' },
  ],
  diseno: [
    { title: 'Diseño de Tarjetas', description: 'Tarjetas de presentación con identidad de marca.' },
    { title: 'Diseño de Hang Tags', description: 'Etiquetas y hang tags para productos y ropa.' },
    { title: 'Diseño de Volantes', description: 'Volantes promocionales atractivos y efectivos.' },
    { title: 'Diseño de Logos', description: 'Logotipos únicos y profesionales.' },
    { title: 'Post para Redes', description: 'Publicaciones para Instagram, Facebook y más.' },
    { title: 'Banner Publicitario', description: 'Banners para eventos y campañas.' },
    { title: 'Invitaciones de Video', description: 'Invitaciones animadas en formato video.' },
    { title: 'Invitaciones Web', description: 'Invitaciones digitales interactivas.' },
  ],
  celebraciones: [
    { title: 'Diseño de Puertas', description: 'Puertas decorativas personalizadas.' },
    { title: 'Circulares', description: 'Circulares decorativos para fiestas.' },
    { title: 'Cilindros', description: 'Cilindros decorativos personalizados.' },
    { title: 'Torteros', description: 'Torteros decorativos para celebraciones.' },
    { title: 'Troquelado en Vinil', description: 'Troquelado decorativo en vinil.' },
  ],
  personalizados: [
    { title: 'Estampado DTF', description: 'Estampado directo a film de alta calidad.' },
    { title: 'Sublimación', description: 'Impresión por sublimación en diversos productos.' },
    { title: 'Llaveros Metálicos', description: 'Llaveros metálicos con grabado de precisión.' },
    { title: 'Imanes Metálicos', description: 'Imanes metálicos para promoción de marca.' },
    { title: 'Llaveros en Acrílico', description: 'Llaveros de acrílico coloridos y personalizados.' },
    { title: 'Serigrafía en Bolsos Notex', description: 'Serigrafía profesional en bolsos.' },
    { title: 'Lanyard', description: 'Lanyards personalizados con logo.' },
    { title: 'Tarjetas PVC', description: 'Tarjetas PVC para membresías y credenciales.' },
  ],
};

const serviceImages: Record<string, string> = {
  'Impresión de Banner': 'impresion banner.png',
  'Impresión de Volante': 'impresion volantes.png',
  'Impresión de Tarjetas': 'impresion tarjetas.png',
  'Impresión de Stickers': 'impresion stickers.png',
  'Impresión en Vinil': 'impresion vinil.png',
  'Vinil sobre Foam': 'impresion vinil sobre foam.png',
};

type SubSectionBlock = { id: string; title: string; body: string; image: string };
type SubEntry = {
  title: string;
  description: string;
  image?: string;
  price?: string;
  sections?: SubSectionBlock[];
};

export default function Services() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [detailService, setDetailService] = useState<SubEntry | null>(null);
  const [apiSubs, setApiSubs] = useState<Record<string, SubEntry[]>>({});
  const [apiServices, setApiServices] = useState<Service[]>([]);
  const [apiLoaded, setApiLoaded] = useState(false);

  useEffect(() => {
    let alive = true;

    getServices()
      .then(({ data }) => {
        if (!alive) return;

        const grouped: Record<string, SubEntry[]> = {};

        for (const service of data) {
          for (const sub of service.subsections) {
            (grouped[service.category] ??= []).push({
              title: sub.title,
              description: sub.description,
              image: sub.image || undefined,
              price: sub.price || undefined,
              sections: (sub.sections ?? []).map((section) => ({
                id: section.id,
                title: section.title,
                body: section.body,
                image: section.image,
              })),
            });
          }
        }

        setApiSubs(grouped);
        setApiServices(data);
        setApiLoaded(true);
      })
      .catch(() => {
        // Si el API no está disponible se mantiene el contenido estático.
      });

    return () => {
      alive = false;
    };
  }, []);

  const categoryServices: SubEntry[] = apiLoaded
    ? (apiSubs[activeCategory] ?? [])
    : (subServices[activeCategory] ?? []);

  const serviceCards = apiServices.length > 0
    ? apiServices.map((service) => {
        const meta = mainCategories.find((cat) => cat.id === service.category) ?? mainCategories[0];

        return {
          id: service.category,
          icon: meta.icon,
          title: service.title,
          description: service.description,
          color: meta.color,
          features: service.features ?? [],
          image: service.image,
        };
      })
    : mainCategories.map((cat) => ({ ...cat, image: '' }));

  return (
    <PageTransition>
      <Seo
        title="Servicios de Diseño e Impresión | RS Creativ Perú"
        description="Impresión, diseño gráfico, celebraciones y productos personalizados. Conoce todos los servicios de RS Creativ en Perú."
      />
      <section className="pt-32 pb-16 bg-gradient-to-b from-accent to-dark">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <motion.div
            className="text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="text-white text-sm font-medium tracking-widest uppercase">
              Nuestros Servicios
            </span>
            <h1 className="text-4xl md:text-5xl font-heading font-bold text-white mt-4 mb-6">
              Soluciones Creativas{' '}
              <span className="text-white">Completas</span>
            </h1>
            <p className="text-white/70 text-lg max-w-2xl mx-auto">
              Desde el diseño hasta la impresión, ofrecemos todo lo que necesitas
              para dar vida a tus proyectos.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-8 bg-white sticky top-20 z-40 border-b border-border">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex flex-wrap gap-3 justify-center">
            {categories.map((category) => {
              const isActive = activeCategory === category.id;
              const Icon = category.icon;
              
              return (
                <motion.button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={`
                    flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium
                    transition-all duration-300 cursor-pointer
                    ${isActive 
                      ? 'bg-accent text-white' 
                      : 'bg-bg-gray text-text-secondary hover:text-text hover:bg-accent/10'
                    }
                  `}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Icon className="w-4 h-4" />
                  {category.name}
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 bg-white min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <AnimatePresence mode="wait">
            {activeCategory === 'all' ? (
              <motion.div
                key="all"
                className="grid grid-cols-1 md:grid-cols-2 gap-8 [grid-auto-rows:1fr]"
                variants={containerVariants(0.15)}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
              >
                {serviceCards.map((cat, cardIndex) => {
                  const Icon = cat.icon;
                  
                  return (
                    <motion.div key={`${cat.id}-${cardIndex}`} variants={itemVariants}>
                      <div 
                        className="cursor-pointer h-full flex flex-col"
                        onClick={() => setActiveCategory(cat.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => { if (e.key === 'Enter') setActiveCategory(cat.id); }}
                      >
                      <Card 
                        className="flex-1 group flex flex-col" 
                        hover 
                        padding="lg"
                      >
                        {cat.image && (
                          <img
                            src={cat.image}
                            alt={cat.title}
                            className="w-full h-40 object-cover rounded-xl mb-4 shadow-sm"
                          />
                        )}
                        <div className="flex items-start gap-4 mb-4">
                          <div className={`
                            w-16 h-16 rounded-2xl bg-gradient-to-br ${cat.color} 
                            flex items-center justify-center flex-shrink-0
                            group-hover:scale-110 transition-transform duration-300
                          `}>
                            <Icon className="w-8 h-8 text-white" />
                          </div>
                          <div>
                            <h3 className="text-xl font-heading font-bold text-text mb-2">
                              {cat.title}
                            </h3>
                            <p className="text-text-secondary text-sm leading-relaxed">
                              {cat.description}
                            </p>
                          </div>
                        </div>
                        
                        {cat.features.length > 0 && (
                          <div className="mt-4 flex-1">
                            <h4 className="text-text font-medium text-xs mb-3 uppercase tracking-wider">
                              Incluye:
                            </h4>
                            <div className="grid grid-cols-2 gap-2">
                              {cat.features.slice(0, 8).map((feature, fIndex) => (
                                <div key={fIndex} className="flex items-center gap-2 text-sm text-text-secondary">
                                  <CheckCircle className="w-4 h-4 text-accent flex-shrink-0" />
                                  {feature}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        <div className="mt-6 pt-4 border-t border-border">
                          <span className="inline-flex items-center gap-2 text-accent text-sm font-medium group-hover:gap-3 transition-all">
                            Ver servicios
                            <ArrowRight className="w-4 h-4" />
                          </span>
                        </div>
                      </Card>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            ) : (
              <motion.div
                key={activeCategory}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
              >
                <div className="mb-8">
                  <button
                    onClick={() => setActiveCategory('all')}
                    className="inline-flex items-center gap-2 text-accent hover:text-accent-hover transition-colors text-sm font-medium cursor-pointer"
                  >
                    ← Volver a todos los servicios
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {categoryServices.map((service, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card className="h-full group" hover padding="md">
                        {(() => {
                          const staticImage = serviceImages[service.title];
                          const imageSrc = service.image
                            || (staticImage ? `${import.meta.env.BASE_URL}impresion/${staticImage}` : '');

                          if (!imageSrc) return null;

                          return (
                            <img
                              src={imageSrc}
                              alt={service.title}
                              className="w-full rounded-lg mb-4 cursor-pointer hover:opacity-80 transition-opacity shadow-md"
                              onClick={() => setLightboxImage(imageSrc)}
                            />
                          );
                        })()}
                        <div className={`
                          w-10 h-10 rounded-xl bg-gradient-to-br ${mainCategories.find(c => c.id === activeCategory)?.color} 
                          flex items-center justify-center mb-4
                          group-hover:scale-110 transition-transform duration-300
                        `}>
                          {(() => {
                            const cat = mainCategories.find(c => c.id === activeCategory);
                            if (!cat) return null;
                            const Icon = cat.icon;
                            return <Icon className="w-5 h-5 text-white" />;
                          })()}
                        </div>
                        
                        <h3 className="text-lg font-heading font-bold text-text mb-2">
                          {service.title}
                        </h3>
                        
                        <p className="text-text-secondary text-sm leading-relaxed flex-1">
                          {service.description}
                        </p>
                        
                        <div className="mt-4 pt-4 border-t border-border flex items-center justify-between gap-3">
                          <button
                            onClick={() => setDetailService(service)}
                            className="inline-flex items-center gap-2 text-accent text-sm font-medium hover:text-accent-hover transition-colors cursor-pointer"
                          >
                            Ver detalle
                          </button>
                          <Link 
                            to="/contacto"
                            className="inline-flex items-center gap-2 text-accent text-sm font-medium hover:text-accent-hover transition-colors"
                          >
                            Solicitar
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                          </Link>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <section className="py-16 bg-mid">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportConfig}
          >
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-white mb-4">
              Solicita nuestro catálogo
            </h2>
            
            <p className="text-white/70 text-lg mb-8">
              Explora todos nuestros servicios y productos disponibles.
            </p>
            
            <a
              href="https://canva.link/rs-creativ"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="primary" size="lg">
                Ver
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </a>
          </motion.div>
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 cursor-pointer"
            onClick={() => setLightboxImage(null)}
          >
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute top-4 right-4 w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white cursor-pointer"
              onClick={() => setLightboxImage(null)}
            >
              <X className="w-6 h-6" />
            </motion.button>
            <motion.img
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              src={lightboxImage}
              alt="Vista ampliada"
              className="max-w-full max-h-[90vh] object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {detailService && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 flex items-start justify-center p-4 overflow-y-auto"
            onClick={() => setDetailService(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              className="bg-white rounded-2xl max-w-2xl w-full my-10 overflow-hidden shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="relative">
                {detailService.image && (
                  <img
                    src={detailService.image}
                    alt={detailService.title}
                    className="w-full h-64 sm:h-80 object-cover"
                  />
                )}
                <button
                  onClick={() => setDetailService(null)}
                  className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 flex items-center justify-center text-text hover:bg-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 sm:p-8">
                <h2 className="text-2xl md:text-3xl font-heading font-bold text-text mb-2">
                  {detailService.title}
                </h2>

                {detailService.price && (
                  <p className="text-accent font-semibold mb-4">{detailService.price}</p>
                )}

                {detailService.description && (
                  <p className="text-text-secondary leading-relaxed mb-6">
                    {detailService.description}
                  </p>
                )}

                {(detailService.sections ?? []).map((section) => (
                  <div key={section.id} className="border-t border-border pt-5 mt-5 space-y-3">
                    {section.title && (
                      <h3 className="text-lg font-heading font-bold text-text">{section.title}</h3>
                    )}
                    {section.image && (
                      <img
                        src={section.image}
                        alt={section.title}
                        className="w-full rounded-lg object-cover"
                      />
                    )}
                    {section.body && (
                      <p className="text-text-secondary leading-relaxed whitespace-pre-line">
                        {section.body}
                      </p>
                    )}
                  </div>
                ))}

                <div className="mt-8">
                  <Link to="/contacto" onClick={() => setDetailService(null)}>
                    <Button variant="primary" size="md">
                      Solicitar
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <CmsSections slug="servicios" />
    </PageTransition>
  );
}
