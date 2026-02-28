import Bentodemo from './bentogrid';

export const Features = () => {
  return (

    <div className="bg-black text-white py-[72px] sm:py-24 ">

      <div className="container mx-auto max-w-7xl">
        <h2 className="text-center text-5xl sm:text-6xl">Incredible Growth</h2>
        <div className='max-w-4xl mx-auto'>
          <p className="text-center mt-5 text-xl text-white/70">
            Arise brings together powerful AI tools for teachers and students, making learning more engaging and effective.
          </p>
        </div>
        <div className="flex flex-col items-center justify-center sm:flex-row gap-4 mt-32">
          <Bentodemo />


        </div>

      </div>


    </div>
  )
}
