import React from 'react';
import { Code, Mail } from 'lucide-react';

export default function DeveloperFooter() {
  return (
    <div className="w-full bg-gray-900 text-gray-300 py-4 px-4 border-t border-gray-800">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-sm">
          <div className="flex items-center gap-2">
            <Code className="w-4 h-4 text-blue-400" />
            <span>Developed by</span>
            <span className="font-semibold text-white">Saurav Kumar Mishra</span>
          </div>
          <span className="hidden sm:inline text-gray-600">|</span>
          <a 
            href="mailto:imsauravkrmishra@gmail.com"
            className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors"
          >
            <Mail className="w-4 h-4" />
            <span>imsauravkrmishra@gmail.com</span>
          </a>
        </div>
      </div>
    </div>
  );
}
