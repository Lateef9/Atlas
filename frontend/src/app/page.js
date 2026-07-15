'use client';

import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

export default function Home() {
  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ['healthCheck'],
    queryFn: async () => {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/health`);
      return response.data;
    },
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 font-sans text-gray-900">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 border border-gray-100"
      >
        <h1 className="text-2xl font-bold mb-6 text-center">Atlas Phase 1</h1>
        
        <div className="space-y-4 mb-8">
          <div className="p-4 rounded-lg bg-gray-50 border">
            <h2 className="text-sm font-semibold text-gray-500 mb-2">Backend Connection Status</h2>
            
            {isLoading ? (
              <div className="flex items-center text-blue-500">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse mr-2" />
                Connecting...
              </div>
            ) : error ? (
              <div className="text-red-500 text-sm">
                <p className="font-semibold">Connection failed</p>
                <p className="opacity-80">{error.message}</p>
              </div>
            ) : (
              <div className="text-green-600">
                <div className="flex items-center mb-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2" />
                  <span className="font-semibold">Connected Successfully</span>
                </div>
                {data?.message && (
                  <p className="text-sm text-gray-600 mt-2">Message: {data.message}</p>
                )}
                {data?.timestamp && (
                  <p className="text-xs text-gray-400 mt-1">
                    Time: {new Date(data.timestamp).toLocaleString()}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <Button 
          onClick={() => refetch()} 
          disabled={isLoading}
          className="w-full"
        >
          {isLoading ? 'Checking...' : 'Check Connection'}
        </Button>
      </motion.div>
    </div>
  );
}