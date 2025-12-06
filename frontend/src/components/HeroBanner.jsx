// src/components/HeroBanner.jsx
import React from 'react';

const HeroBanner = () => {
  return (
    // Khu vực Banner chính: Sử dụng màu nền sáng và padding lớn
    <div className="bg-gradient-to-r from-indigo-50 to-white py-16 md:py-24 shadow-inner">
      <div className="container mx-auto px-8 flex flex-col md:flex-row items-center justify-between gap-8">
        
        {/* Nội dung Banner (Văn bản và CTA) */}
        <div className="md:w-1/2 text-center md:text-left">
          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight mb-4">
            Khám phá Tri thức <span className="text-indigo-600">Mới mỗi Ngày</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Hơn 10,000 đầu sách thuộc mọi thể loại đang chờ bạn. Yêu cầu mượn trực tuyến ngay hôm nay!
          </p>
          
          {/* Nút Kêu gọi Hành động (CTA) */}
          <div className="flex justify-center md:justify-start space-x-4">
            <button className="bg-indigo-600 text-white text-lg py-3 px-8 rounded-full font-bold shadow-lg hover:bg-indigo-700 transform hover:scale-105 transition duration-300">
              Tìm Sách Hot
            </button>
            <button className="bg-white text-indigo-600 text-lg py-3 px-8 rounded-full font-bold border border-indigo-600 shadow-md hover:bg-indigo-50 transition duration-300">
              Lịch sử của tôi
            </button>
          </div>
        </div>
        
        {/* Hình ảnh minh họa (Thêm hình ảnh thực tế nếu có) */}
        <div className="md:w-1/3 mt-8 md:mt-0">
          <img 
            src="https://cdn.pixabay.com/photo/2020/09/30/12/18/books-5615562_1280.jpg?v=1" 
            alt="Library Illustration" 
            className="w-full h-auto rounded-xl shadow-2xl"
          />
        </div>
      </div>
    </div>
  );
};

export default HeroBanner;