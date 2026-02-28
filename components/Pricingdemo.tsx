import Bentodemo from './bentogrid';
import PricingTable, { PricingTab } from './pricing';

export const Pricing = () => {
  return (

    <div className="bg-black text-white  bg-gradient-to-b from-black via-[#5D2CA8] to-black py-[72px] sm:py-24 ">

      <div className="container mx-auto max-w-7xl">
        <h2 className="text-center text-5xl sm:text-6xl">Choose Your Plan</h2>
        <div className='max-w-xl mx-auto'>
          <p className="text-center mt-5 text-xl text-white/70">
            There are many variations available, but the majority have suffered.
          </p>
        </div>
        <div className="flex flex-col items-center justify-center sm:flex-row gap-4 px-24 py-[72px] sm:py-24  ">
          <PricingTable />


        </div>

      </div>


    </div>
  )
}
