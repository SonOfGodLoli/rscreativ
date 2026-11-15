/**
 * Página Portfolio - Portafolio de RS Creativ
 * 
 * Página que muestra el portafolio de trabajos realizados por RS Creativ.
 * 
 * Funcionalidades:
 * - Grid de estilo masonry para mostrar proyectos
 * - Filtro de categorías (Todos, Branding, Impresión, Digital, Eventos)
 * - Efecto hover con overlay mostrando detalles del proyecto
 * - Modal/Lightbox para ver detalles ampliados de cada proyecto
 * - Animaciones de scroll con Framer Motion
 * - Diseño completamente responsive
 * 
 * Los datos del portafolio se muestran de forma estática con placeholder images.
 * En producción, estos datos se obtendrían del API endpoint /portfolio.
 */

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Eye, 
  X, 
  User, 
  Tag,
  Filter,
  Film,
  Info,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';

// Variantes de animación
import {
  containerVariants,
  itemVariants,
  viewportConfig,
} from '@/animations/variants';

// Componentes UI reutilizables
import Button from '@/components/ui/Button';
import PageTransition from '@/components/ui/PageTransition';
import CmsSections from '@/components/cms/CmsSections';
import Seo from '@/components/Seo';
import VideoEmbed from '@/components/ui/VideoEmbed';
import { getPortfolio } from '@/services/api';

/**
 * Categorías de filtro del portafolio.
 */
const categories = [
  { id: 'all', name: 'Todos' },
  { id: 'branding', name: 'Branding' },
  { id: 'impresion', name: 'Impresión' },
  { id: 'digital', name: 'Digital' },
  { id: 'eventos', name: 'Eventos' },
];

/**
 * Interfaz para los items del portafolio.
 * Define la estructura de cada proyecto.
 */
interface PortfolioItemData {
  id: number | string;
  title: string;
  description: string;
  category: string;
  client: string;
  image: string;
  images?: string[];
  videos?: string[];
  featured: boolean;
  color: string;
}

/**
 * Datos del portafolio con proyectos de ejemplo.
 * Cada proyecto tiene título, descripción, categoría, cliente,
 * URL de imagen (placeholder) y si es destacado.
 */
const portfolioItems: PortfolioItemData[] = [
  {
    id: 1,
    title: 'Identidad Visual - Café Aroma',
    description: 'Diseño completo de identidad visual para cadena de cafeterías premium. Incluye logo, tarjetas, menu y papelería.',
    category: 'branding',
    client: 'Café Aroma',
    image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=600&fit=crop',
    featured: true,
    color: 'bg-amber-900/30',
  },
  {
    id: 2,
    title: 'Banner Publicitario - TechStore',
    description: 'Diseño e impresión de banners para lanzamiento de tienda de tecnología.',
    category: 'impresion',
    client: 'TechStore',
    image: 'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?w=800&h=600&fit=crop',
    featured: false,
    color: 'bg-blue-900/30',
  },
  {
    id: 3,
    title: 'Redes Sociales - FitnessPlus',
    description: 'Diseño de plantillas para Instagram y Facebook para gimnasio premium.',
    category: 'digital',
    client: 'FitnessPlus',
    image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&h=600&fit=crop',
    featured: true,
    color: 'bg-green-900/30',
  },
  {
    id: 4,
    title: 'Decoración - Boda Real',
    description: 'Elementos decorativos personalizados para boda de ensueño.',
    category: 'eventos',
    client: 'Boda Real',
    image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&h=600&fit=crop',
    featured: false,
    color: 'bg-pink-900/30',
  },
  {
    id: 5,
    title: 'Packaging - Organic Beauty',
    description: 'Diseño de empaques para línea de productos naturales y orgánicos.',
    category: 'branding',
    client: 'Organic Beauty',
    image: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&h=600&fit=crop',
    featured: true,
    color: 'bg-emerald-900/30',
  },
  {
    id: 6,
    title: 'Volantes Promocionales',
    description: 'Campaña de volantes para restaurantes y servicios locales.',
    category: 'impresion',
    client: 'MultiCliente',
    image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=600&fit=crop',
    featured: false,
    color: 'bg-purple-900/30',
  },
  {
    id: 7,
    title: 'App Mobile - QuickDelivery',
    description: 'Diseño de interfaz de usuario para aplicación de delivery.',
    category: 'digital',
    client: 'QuickDelivery',
    image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&h=600&fit=crop',
    featured: false,
    color: 'bg-orange-900/30',
  },
  {
    id: 8,
    title: 'Fiesta Infantil - Mundo Mágico',
    description: 'Decoración completa para fiesta infantil temática.',
    category: 'eventos',
    client: 'Mundo Mágico',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800&h=600&fit=crop',
    featured: true,
    color: 'bg-yellow-900/30',
  },
];

/**
 * Componente principal de la página de Portafolio.
 */
export default function Portfolio() {
  /** Categoría activa para filtrar proyectos */
  const [activeCategory, setActiveCategory] = useState('all');

  /** Proyectos cargados desde el panel (null mientras carga o si falla) */
  const [apiItems, setApiItems] = useState<PortfolioItemData[] | null>(null);
  
  /** Item seleccionado para el lightbox/modal */
  const [selectedItem, setSelectedItem] = useState<PortfolioItemData | null>(null);

  /** Imagen visible en el modal */
  const [activeImage, setActiveImage] = useState(0);

  /** Indica si se muestra la información ampliada del proyecto */
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    let alive = true;

    const categoryColors: Record<string, string> = {
      branding: 'bg-amber-900/30',
      impresion: 'bg-blue-900/30',
      diseno: 'bg-blue-900/30',
      digital: 'bg-green-900/30',
      celebraciones: 'bg-pink-900/30',
      eventos: 'bg-pink-900/30',
      personalizados: 'bg-purple-900/30',
    };

    getPortfolio()
      .then(({ data }) => {
        if (!alive) return;

        setApiItems(
          data.map((item) => ({
            id: item.id,
            title: item.title,
            description: item.description,
            category: item.category,
            client: item.client_name,
            image: item.images[0] ?? '',
            images: item.images,
            videos: item.videos ?? [],
            featured: item.featured,
            color: categoryColors[item.category] ?? 'bg-accent/20',
          }))
        );
      })
      .catch(() => {
        // Si el API no está disponible se mantiene el contenido estático.
      });

    return () => {
      alive = false;
    };
  }, []);

  const items = apiItems && apiItems.length > 0 ? apiItems : portfolioItems;

  /**
   * Filtra los items del portafolio según la categoría seleccionada.
   */
  const filteredItems = activeCategory === 'all'
    ? items
    : items.filter(item => item.category === activeCategory);

  /**
   * Abre el modal con los detalles del proyecto seleccionado.
   */
  const openModal = (item: PortfolioItemData) => {
    setSelectedItem(item);
    setActiveImage(0);
    setShowDetails(false);
    // Bloquear scroll del body cuando el modal está abierto
    document.body.style.overflow = 'hidden';
  };

  /**
   * Cierra el modal y restaura el scroll del body.
   */
  const closeModal = () => {
    setSelectedItem(null);
    setShowDetails(false);
    document.body.style.overflow = 'unset';
  };

  /**
   * Obtiene el nombre de la categoría por su ID.
   */
  const getCategoryName = (categoryId: string) => {
    return categories.find(c => c.id === categoryId)?.name || categoryId;
  };

  /** Imágenes disponibles del proyecto seleccionado. */
  const modalImages = selectedItem
    ? selectedItem.images?.length
      ? selectedItem.images
      : selectedItem.image
        ? [selectedItem.image]
        : []
    : [];

  const currentImage = modalImages[activeImage] ?? modalImages[0] ?? '';

  return (
    <PageTransition>
      <Seo
        title="Portafolio de Trabajos | RS Creativ Perú"
        description="Proyectos de diseño, impresión, branding y personalizados realizados por RS Creativ."
      />
      {/* ==================== HEADER DE LA PÁGINA ==================== */}
      <section className="pt-32 pb-16 bg-gradient-to-b from-accent to-dark">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <motion.div
            className="text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Etiqueta superior */}
            <span className="text-white text-sm font-medium tracking-widest uppercase">
              Nuestro Trabajo
            </span>
            
            {/* Título principal */}
            <h1 className="text-4xl md:text-5xl font-heading font-bold text-white mt-4 mb-6">
              Portafolio de{' '}
              <span className="text-white">Proyectos</span>
            </h1>
            
            {/* Subtítulo */}
            <p className="text-white/70 text-lg max-w-2xl mx-auto">
              Explora nuestra colección de trabajos y descubre cómo hemos ayudado
              a nuestros clientes a alcanzar sus objetivos.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ==================== FILTROS DE CATEGORÍA ==================== */}
      <section className="py-8 bg-white sticky top-20 z-40 border-b border-border">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex flex-wrap gap-3 justify-center">
            {categories.map((category) => {
              const isActive = activeCategory === category.id;
              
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
                  <Filter className="w-4 h-4" />
                  {category.name}
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== GRID DE PORTAFOLIO ==================== */}
      <section className="py-16 bg-white min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          
          {/* Contador de proyectos */}
          <motion.p
            className="text-text-secondary text-sm mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            Mostrando {filteredItems.length} proyecto{filteredItems.length !== 1 ? 's' : ''}
          </motion.p>

          {/* Grid de portafolio con layout masonry simulado */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory}
              className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6"
              variants={containerVariants(0.1)}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
            >
              {filteredItems.map((item) => (
                <motion.div
                  key={item.id}
                  variants={itemVariants}
                  layout
                  className="break-inside-avoid"
                >
                  <div 
                    className={`
                      relative group rounded-xl overflow-hidden cursor-pointer
                      border border-border hover:border-accent/30
                      transition-all duration-300
                      ${item.color}
                    `}
                    onClick={() => openModal(item)}
                  >
                    {/* Imagen del proyecto */}
                    <div className="relative overflow-hidden">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-110"
                          loading="lazy"
                        />
                      ) : (
                        <div className="aspect-video w-full bg-gradient-to-br from-dark to-mid" />
                      )}
                      
                      {/* Overlay con información al hacer hover */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                        
                        {/* Badge de categoría */}
                        <span className="inline-flex items-center gap-1 text-accent text-xs font-medium mb-2">
                          <Tag className="w-3 h-3" />
                          {getCategoryName(item.category)}
                        </span>
                        
                        {/* Título del proyecto */}
                        <h3 className="text-lg font-heading font-bold text-white mb-1">
                          {item.title}
                        </h3>
                        
                        {/* Cliente */}
                        <div className="flex items-center gap-1 text-white/70 text-sm">
                          <User className="w-3 h-3" />
                          {item.client}
                        </div>
                        
                        {/* Botón de vista previa */}
                        <div className="mt-4">
                          <span className="inline-flex items-center gap-2 text-accent text-sm font-medium">
                            <Eye className="w-4 h-4" />
                            Ver Proyecto
                          </span>
                        </div>
                      </div>

                      {/* Indicador de video */}
                      {(item.videos?.length ?? 0) > 0 && (
                        <span className="absolute top-4 left-4 z-10 inline-flex items-center gap-1 rounded-full bg-black/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                          <Film className="w-3.5 h-3.5" />
                          Video
                        </span>
                      )}
                    </div>
                    
                    {/* Badge de destacado */}
                    {item.featured && (
                      <div className="absolute top-4 right-4 bg-accent text-white text-xs font-bold px-3 py-1 rounded-full">
                        Destacado
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ==================== MODAL/LIGHTBOX ==================== */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Overlay de fondo oscuro */}
            <div 
              className="absolute inset-0 bg-black/90 backdrop-blur-sm"
              onClick={closeModal}
            />
            
            {/* Contenido del modal */}
            <motion.div
              className="relative z-10 bg-white rounded-2xl max-w-5xl w-full max-h-[94vh] overflow-y-auto border border-border"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            >
              {/* Botón cerrar */}
              <button
                onClick={closeModal}
                aria-label="Cerrar"
                className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-white/95 shadow-lg flex items-center justify-center text-dark hover:bg-accent/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Vista ampliada de la imagen principal */}
              {currentImage && (
                <div className="rounded-t-2xl bg-[#0b0b14] p-3 sm:p-6">
                  <div className="flex items-center justify-center">
                    <img
                      src={currentImage}
                      alt={selectedItem.title}
                      className="max-h-[55vh] sm:max-h-[62vh] w-auto max-w-full object-contain"
                    />
                  </div>

                  {modalImages.length > 1 && (
                    <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                      {modalImages.map((url, index) => (
                        <button
                          key={`${url}-${index}`}
                          type="button"
                          onClick={() => setActiveImage(index)}
                          aria-label={`Ver imagen ${index + 1}`}
                          className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                            index === activeImage
                              ? 'border-accent ring-2 ring-accent/30'
                              : 'border-white/20 opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img src={url} alt={`Imagen ${index + 1}`} className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Información del proyecto */}
              <div className="p-6 pr-16 sm:p-8 sm:pr-20">
                {/* Categoría */}
                <span className="inline-flex items-center gap-1 text-accent text-sm font-medium mb-3">
                  <Tag className="w-4 h-4" />
                  {getCategoryName(selectedItem.category)}
                </span>

                {/* Título */}
                <h2 className="text-2xl md:text-3xl font-heading font-bold text-text mb-4">
                  {selectedItem.title}
                </h2>

                {/* Cliente */}
                <div className="flex items-center gap-2 text-text-secondary mb-6">
                  <User className="w-4 h-4 text-accent" />
                  <span>Cliente: <span className="text-text">{selectedItem.client}</span></span>
                </div>

                {/* Acciones */}
                <div className="flex flex-wrap gap-3">
                  <Button variant="primary" size="md" onClick={() => setShowDetails((value) => !value)}>
                    <Info className="mr-2 w-4 h-4" />
                    {showDetails ? 'Ocultar detalles' : 'Ver detalles'}
                  </Button>
                  <Link to="/contacto" onClick={closeModal}>
                    <Button variant="secondary" size="md">
                      Proyecto Similar
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </Link>
                  <Button variant="secondary" size="md" onClick={closeModal}>
                    Cerrar
                  </Button>
                </div>

                {/* Detalles ampliados */}
                <AnimatePresence initial={false}>
                  {showDetails && (
                    <motion.div
                      key="details"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-6 border-t border-border pt-6">
                        <h3 className="font-heading font-semibold text-text mb-2">Descripción del proyecto</h3>
                        <p className="text-text-secondary leading-relaxed">
                          {selectedItem.description}
                        </p>

                        {modalImages.length > 1 && (
                          <div className="mt-6">
                            <h3 className="font-heading font-semibold text-text mb-3">
                              Galería completa ({modalImages.length} imágenes)
                            </h3>
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                              {modalImages.map((url, index) => (
                                <button
                                  key={`gallery-${url}-${index}`}
                                  type="button"
                                  onClick={() => setActiveImage(index)}
                                  className={`overflow-hidden rounded-xl border-2 transition ${
                                    index === activeImage
                                      ? 'border-accent ring-2 ring-accent/30'
                                      : 'border-border hover:border-accent/40'
                                  }`}
                                >
                                  <img
                                    src={url}
                                    alt={`${selectedItem.title} - Imagen ${index + 1}`}
                                    loading="lazy"
                                    className="h-32 w-full object-cover"
                                  />
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {(selectedItem.videos?.length ?? 0) > 0 && (
                          <div className="mt-6 space-y-4">
                            <h3 className="flex items-center gap-2 font-heading font-semibold text-text">
                              <Film className="w-5 h-5 text-accent" />
                              Video del proyecto
                            </h3>
                            {selectedItem.videos!.map((url, index) => (
                              <VideoEmbed
                                key={`${url}-${index}`}
                                url={url}
                                title={`${selectedItem.title} - Video ${index + 1}`}
                                poster={currentImage || undefined}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== CTA SECTION ==================== */}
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
      <CmsSections slug="portfolio" />
    </PageTransition>
  );
}
