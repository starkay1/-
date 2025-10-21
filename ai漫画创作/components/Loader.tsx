
import React from 'react';

const Loader: React.FC = () => {
  return (
    <div className="flex justify-center items-center p-4">
      <div className="w-8 h-8 border-4 border-dashed rounded-full animate-spin border-blue-400"></div>
    </div>
  );
};

export default Loader;
