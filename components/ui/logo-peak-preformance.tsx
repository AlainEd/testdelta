import React from "react";
import Image from "next/image";

interface LogoPeakPreformanceProps {
  width?: number;
  height?: number;
  className?: string;
}

const LogoPeakPreformance = ({ 
  width = 400, 
  height = 100, 
  className = "w-full h-12 object-contain" 
}: LogoPeakPreformanceProps) => {
  return (
    <Image
      src="/assets/logo-peak.png"
      alt="Logo Peak"
      width={width}
      height={height}
      className={className}
    />
  );
};

export default LogoPeakPreformance;
