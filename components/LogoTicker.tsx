"use client";
import { cn } from "@/lib/utils";

const reviews = [
  {
    name: "Dr. Priya Sharma",
    username: "@priya_edu",
    body: "ARISE has revolutionized how I create presentations. The AI integration saves me hours of work every week.",
    img: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop&crop=face",
  },
  {
    name: "Prof. Rajesh Kumar",
    username: "@rajesh_teach",
    body: "The question paper generator is incredibly accurate. My students love the variety and quality of questions.",
    img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
  },
  {
    name: "Ananya Singh",
    username: "@ananya_student",
    body: "The AI mentor feature has helped me understand complex topics better than any textbook ever could.",
    img: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face",
  },
  {
    name: "Dr. Vikram Patel",
    username: "@vikram_phd",
    body: "PDF processing and content extraction works flawlessly. It's become an essential tool in my research.",
    img: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
  },
  {
    name: "Kavya Reddy",
    username: "@kavya_teacher",
    body: "The learning roadmaps are personalized and effective. My students' performance has improved significantly.",
    img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face",
  },
  {
    name: "Arjun Mehta",
    username: "@arjun_learner",
    body: "ARISE's AI notes feature helps me organize information better than any traditional note-taking method.",
    img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face",
  },
];

const ReviewCard = ({
  img,
  name,
  username,
  body,
}: {
  img: string;
  name: string;
  username: string;
  body: string;
}) => {
  return (
    <figure
      className={cn(
        "relative h-full w-64 cursor-pointer overflow-hidden rounded-xl border p-4",
        "border-white/20 bg-white/5 hover:bg-white/10",
      )}
    >
      <div className="flex flex-row items-center gap-2">
        <img className="rounded-full" width="32" height="32" alt="" src={img} />
        <div className="flex flex-col">
          <figcaption className="text-sm font-medium text-white">
            {name}
          </figcaption>
          <p className="text-xs font-medium text-white/60">{username}</p>
        </div>
      </div>
      <blockquote className="mt-2 text-sm text-white/80">{body}</blockquote>
    </figure>
  );
};

const Marquee = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="relative overflow-hidden">
      <div
        className="flex gap-4"
        style={{
          animation: 'marqueeMove 40s linear infinite reverse',
          display: 'inline-flex',
          width: 'max-content',
        }}
      >
        {Array(4)
          .fill(0)
          .map((_, i) => (
            <div key={i} className="flex gap-4">
              {children}
            </div>
          ))}
      </div>
      <style jsx>{`
        @keyframes marqueeMove {
          0% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(-100%);
          }
        }
      `}</style>
    </div>
  );
};

export const LogoTicker = () => {
  return (
    <div className="bg-black text-white py-[72px] sm:py-24">
      <div className="container mx-auto max-w-7xl">
        <h2 className="text-lg text-center text-white/70 mb-16">Trusted by educators and students worldwide</h2>

        <div className="relative flex w-full items-center justify-center overflow-hidden">
          <Marquee>
            {reviews.map((review) => (
              <ReviewCard key={review.username} {...review} />
            ))}
          </Marquee>
          <div className="pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-black"></div>
          <div className="pointer-events-none absolute inset-y-0 right-0 w-1/4 bg-gradient-to-l from-black"></div>
        </div>

      </div>

    </div>
  )
};
