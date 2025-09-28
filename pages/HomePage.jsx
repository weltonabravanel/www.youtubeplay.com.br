import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useLocation } from 'react-router-dom';
import { Search, Radio, TrendingUp } from 'lucide-react';
import VideoCard from '../components/VideoCard';
import { searchVideos, getTrendingVideos, getLiveStreams } from '../services/ApiService';
import { motion } from 'framer-motion';

const HomePage = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchParams] = useSearchParams();
  const location = useLocation();

  const searchQuery = searchParams.get('search');
  const category = searchParams.get('category');

  // Função para embaralhar (shuffle) os vídeos
  const shuffleArray = (array) => {
    return [...array].sort(() => Math.random() - 0.5);
  };

  const fetchVideos = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      let result = [];
      let searchTerm = '';

      if (searchQuery && searchQuery.trim()) {
        searchTerm = searchQuery.trim();
        console.log('Searching for:', searchTerm);
        result = await searchVideos(searchTerm, 35);
      } else if (category && category.trim()) {
        searchTerm = category.trim();
        console.log('Searching category:', searchTerm);

        if (category === 'live') {
          result = await getLiveStreams(35);
        } else if (category === 'trending') {
          result = await getTrendingVideos(35);
        } else {
          result = await searchVideos(searchTerm, 35);
        }
      } else {
        console.log('Loading trending videos from Brazil');
        result = await getTrendingVideos(35);
      }

      console.log(`Successfully fetched ${result?.length || 0} videos`);
      // Embaralhar os vídeos antes de setar
      setVideos(shuffleArray(result || []));

    } catch (error) {
      console.error('Error fetching videos:', error);
      setError(error.message || 'Falha ao carregar vídeos');
      setVideos([]);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, category]);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  const handleRetry = () => {
    setError(null);
    fetchVideos();
  };

  const getCategoryTitle = () => {
    if (searchQuery) return `Resultados para "${searchQuery}"`;

    switch (category) {
      case 'trending': return 'Em Alta';
      case 'Ao vivo': return 'Ao vivo';
      case 'música': return 'Música';
      case 'Jogos': return 'Jogos';
      case 'notícias': return 'Notícias';
      case 'Esportes': return 'Esportes';
      case 'educação': return 'Educação';
      case 'filmes': return 'Filmes';
      case 'moda': return 'Moda';
      default: return 'Em Alta';
    }
  };

  const getCategoryIcon = () => {
    if (category === 'live') return <Radio className="w-6 h-6 text-red-600" />;
    return <TrendingUp className="w-6 h-6 text-red-600" />;
  };

  const handleTagClick = (tag) => {
    const params = new URLSearchParams();

    const tagLower = tag.toLowerCase();

    if (tagLower === 'ao vivo') {
      params.set('category', 'live');
    } else if (
      ['música', 'jogos', 'notícias', 'esportes', 'educação', 'estilo', 'filmes', 'vida', 'animais', 'clips', 'moda'].includes(tagLower)
    ) {
      params.set('category', tagLower);
    } else {
      params.set('search', tagLower);
    }

    window.history.pushState({}, '', `?${params.toString()}`);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  // Loading state
  if (loading) {
    return (
      <div className="p-4 sm:p-6 pt-20 min-h-screen">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-5 gap-4">
          {Array.from({ length: 24 }).map((_, index) => (
            <div key={index} className="animate-pulse">
              <div className="bg-gray-300 aspect-video rounded-xl mb-3"></div>
              <div className="flex">
                <div className="w-9 h-9 bg-gray-300 rounded-full mr-3 flex-shrink-0"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-300 rounded mb-2 w-full"></div>
                  <div className="h-3 bg-gray-300 rounded w-3/4 mb-1"></div>
                  <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="p-4 sm:p-6 pt-20 min-h-screen">
        <div className="text-center py-12">
          <div className="mb-4">
            <Search className="w-16 h-16 text-red-300 mx-auto mb-4" />
          </div>
          <h2 className="text-xl font-semibold text-gray-600 mb-2">Oops! Algo deu errado</h2>
          <p className="text-gray-500 mb-4">{error}</p>
          <button
            onClick={handleRetry}
            className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Tentar Novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 pt-20 min-h-screen">
      <div className="mb-6 border-b border-gray-200 pb-4">
        <div className="flex items-center space-x-3 mb-2">
          {getCategoryIcon()}
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{getCategoryTitle()}</h1>
        </div>
        <p className="text-gray-600">
          {videos.length === 0 ? 'Nenhum vídeo encontrado' :
           `${videos.length} vídeo${videos.length !== 1 ? 's' : ''} ${category === 'live' ? 'ao vivo' : 'encontrado'}${videos.length !== 1 ? 's' : ''}`}
        </p>

        {/* TAGS SUGERIDAS */}
        <div className="hidden md:flex flex-wrap gap-2 mt-4">
          {[
            'Artes',
            'Jogos',
            'Notícias',
            'Live',
            'Podcasts',
            'Filmes',
            'Esportes',
            'Educação',
            'Moda',
            'Comédia',
            'Músicas',
            'Futebol',
            'Youtubers',
            'Animação',
            'Tecnologia',
            'Trailers',
            'Estreia'
          ].map((tag) => (
            <button
              key={tag}
              onClick={() => handleTagClick(tag)}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-sm font-medium text-gray-800 rounded-full transition-colors"
            >
              {tag}
            </button>
          ))}
        </div>

        {category === 'live' && videos.length > 0 && (
          <p className="text-sm text-red-600 mt-2 flex items-center">
            <Radio className="w-4 h-4 mr-1" />
            Transmissões ao vivo do Brasil e mundo
          </p>
        )}
      </div>

      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-5 gap-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {videos.map((video, index) => {
          const isLive = video.snippet?.liveBroadcastContent === 'live' ||
            video.liveStreamingDetails?.actualStartTime ||
            category === 'live';

          return (
            <motion.div
              key={video.id?.videoId || video.id || `video-${index}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(index * 0.02, 0.5) }}
            >
              <VideoCard video={video} isLive={isLive} />
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
};

export default HomePage;