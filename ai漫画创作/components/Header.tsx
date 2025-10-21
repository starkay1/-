import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="text-center p-6 text-white">
      <h1 className="text-4xl md:text-5xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
        AI漫画创作
      </h1>
      <p className="text-gray-400 text-lg">
        将你的故事变为现实。描述一个场景，让AI为你创作漫画分镜。
      </p>
    </header>
  );
};

export default Header;