import '../customscroll.css'
import HomeBackground from './HomeBackground';
import SamplePrompts from './SamplePrompts';
import PrompterFactory from './PrompterFactory';
import MainPrompter from './MainPrompter';

export const dynamicParams = false;

export default async function Home() {

  return (
    <main className="flex w-full bg-slate-100 dark:bg-gray-900">
      <div id='reduced_container' className='w-full m-1 rounded-md relative overflow-clip'>
        <div className='flex justify-center items-center h-full'>
          <div className='flex flex-col w-[40rem] z-10'>
            <h1 className='text-3xl text-slate-600 dark:text-slate-100 text-center mb-6'>What&apos;s your deep dive today?</h1>
              <MainPrompter />
          </div>
        </div>
        <div className='absolute w-full h-full top-0'>
          <HomeBackground />
        </div>
      </div>
    </main>
  );
}
