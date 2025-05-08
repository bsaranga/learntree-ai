'use client'

import { useEffect, useRef, useState } from "react";
import fixedLayout from '@/helpers/imgLayout';
import { getRawImageData } from "@/helpers/clientUtils";
import { image } from "d3";

type ImageLayoutOptions = {
    spacing: number;
    containerWidth: number;
    idealElementHeight: number;
}

type ImageItem = {
    src: string;
    alt: string;
}

export default function ImageGrid({images, options}: {images: ImageItem[], options: ImageLayoutOptions}) {
    const [allImages, setAllImages] = useState<any[]>([])
    const imageContainer = useRef<HTMLDivElement>(null);
    
    useEffect(() => {
        const loadImage = (img: any) => {
            return new Promise((resolve, reject) => {
                const image = new Image();
                image.src = img.src;
                image.alt = img.alt;
                image.onerror = (ev) => {
                    reject(`Error loading image: ${img.src}`);
                }
                image.onload = (ev) => {
                    resolve({
                        src: img.src,
                        width: (ev.target as HTMLImageElement)?.width,
                        height: (ev.target as HTMLImageElement)?.height,
                    });
                };
            });
        };

        Promise.allSettled(images.map(loadImage)).then((loadedImages: any) => {
            loadedImages = loadedImages.filter((img: any) => img.status === 'fulfilled').map((img: any) => img.value);
            
            // TODO: compare raw image data to detect duplicates and remove them
            /* loadedImages.forEach((img: any) => {
                getRawImageData(img.src, (data: Uint8ClampedArray<ArrayBufferLike>, width: number, height: number) => {
                    console.log('Image data:', data);
                })
            }); */

            const layoutInfo: any = fixedLayout(loadedImages.map((img: any) => ({width: img.width, height: img.height})), {
                spacing: options.spacing,
                containerWidth: options.containerWidth,
                idealElementHeight: options.idealElementHeight,
            });

            loadedImages.map((img: any, i: number) => {
                img.layout = (layoutInfo as any).positions[i];
            });

            const occupiedSpace = loadedImages.reduce((acc: number, img: any) => acc + img.layout.width, 0) + (loadedImages.length - 1) * options.spacing;

            if (imageContainer.current) {
                imageContainer.current.style.width = Math.min(occupiedSpace, layoutInfo.width) + 'px';
                imageContainer.current.style.height = layoutInfo.height + 'px';
            }

            setAllImages(loadedImages);
        });
    }, [images, options]);

    return <div ref={imageContainer} className="relative">
        {
            allImages.map((img, i) => {
                // eslint-disable-next-line @next/next/no-img-element
                return <img style={{
                    position: 'absolute',
                    backgroundColor: 'white',
                    top: img.layout.y,
                    left: img.layout.x,
                    width: img.layout.width,
                    height: img.layout.height,
                }} key={i} src={img.src} alt={img.alt} />
            })
        }
    </div>
}