import '../customscroll.css'
import HomeBackground from './HomeBackground';

export const dynamicParams = false;

export async function generateStaticParams() {
  return [
    { slug: [""] },
    { slug: ["1"] },
    { slug: ["2"] },
    { slug: ["3"] },
    { slug: ["4"] },
  ]
}

export default async function Home({params}: {params: {slug: string}}) {
  const { slug } = await params;
  console.log(`Current Page: ${slug}`);
  return (
    <main className="flex w-full">
      <div id='reduced_container' className='w-full m-1 rounded-md relative overflow-clip'>
        <div className='flex justify-center items-center h-full'>
          <div className='flex flex-col w-[46rem]'>
            <h1 className='text-3xl text-slate-600 text-center mb-4'>What&apos;s your deep dive today?</h1>
            <textarea placeholder='Satisfy your curiosity...' className='border-2 p-2 rounded-md bg-white' />
          </div>
        </div>
        <div className='absolute w-full h-full top-0 bg-white -z-[1] blur-[2px]'>
          <HomeBackground />
        </div>
      </div>
    </main>
  );
}
