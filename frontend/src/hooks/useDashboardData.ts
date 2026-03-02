import { useState, useEffect, useMemo } from 'react';
import type { Post, Platform, Metric } from '../types';
import { api } from '../api';

export function useDashboardData() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [allMetrics, setAllMetrics] = useState<Metric[]>([]);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [postMetrics, setPostMetrics] = useState<Metric[]>([]);

  const fetchInitialData = async () => {
    const [p, pl, m] = await Promise.all([
      api.posts.list(),
      api.platforms.list(),
      api.metrics.list()
    ]);
    setPosts(p || []);
    setPlatforms(pl || []);
    setAllMetrics(m || []);
    if (p?.length > 0 && !selectedPost) setSelectedPost(p[0]);
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (selectedPost) {
      api.posts.getMetrics(selectedPost.id_post).then(setPostMetrics);
    }
  }, [selectedPost]);

  const globalKPIs = useMemo(() => {
    const totalViews = allMetrics.reduce((acc, m) => acc + m.visualizaciones, 0);
    const totalInteractions = allMetrics.reduce((acc, m) => acc + m.likes + m.comentarios + m.compartidos + m.guardados, 0);
    const avgER = totalViews > 0 ? (totalInteractions / totalViews) * 100 : 0;
    
    const platformStats: Record<number, number> = {};
    allMetrics.forEach(m => {
      platformStats[m.id_plataforma] = (platformStats[m.id_plataforma] || 0) + m.visualizaciones;
    });
    const bestPlatformId = Object.entries(platformStats).sort((a, b) => b[1] - a[1])[0]?.[0];
    const bestPlatformName = platforms.find(p => p.id_plataforma === Number(bestPlatformId))?.nombre_red || "-";

    return { totalViews, totalInteractions, avgER, bestPlatformName };
  }, [allMetrics, platforms]);

  return {
    posts,
    platforms,
    allMetrics,
    selectedPost,
    setSelectedPost,
    postMetrics,
    globalKPIs,
    refreshPosts: () => api.posts.list().then(setPosts),
    refreshMetrics: () => {
      api.metrics.list().then(setAllMetrics);
      if (selectedPost) api.posts.getMetrics(selectedPost.id_post).then(setPostMetrics);
    }
  };
}
