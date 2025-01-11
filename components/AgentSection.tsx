import React from 'react';

type SocialPlatform = 'twitter' | 'facebook' | 'linkedin';

interface Agent {
  name: string;
  role: string;
  image: string;
  bio: string;
  social: Record<SocialPlatform, string>;
}

// Icon files and accessible labels for each social platform
const SOCIAL_ICONS: Record<SocialPlatform, { label: string; icon: string }> = {
  twitter: { label: 'Twitter', icon: '/images/twitter.png' },
  facebook: { label: 'Facebook', icon: '/images/instagram.png' },
  linkedin: { label: 'LinkedIn', icon: '/images/google.png' },
};

const agents: Agent[] = [
  {
    name: "Kamil Pathan",
    role: "Agent",
    image: "/images/kamil.JPG",
    bio: "Meet our expert agent, Kamil, dedicated to finding your dream home with personalized service and local knowledge.",
    social: {
      twitter: "#",
      facebook: "#",
      linkedin: "#",
    },
  },
  {
    name: "Ahtisham Hussain",
    role: "Agent",
    image: "/images/ahtisham.jpg",
    bio: "Introducing Ahtisham, your trusted real estate agent, committed to guiding you through every step of your property journey.",
    social: {
      twitter: "#",
      facebook: "#",
      linkedin: "#",
    },
  },
  {
    name: "Asif Hussain",
    role: "Agent",
    image: "/images/asif.jpg",
    bio: "Say hello to Asif, a passionate real estate professional ready to help you navigate the market with ease.",
    social: {
      twitter: "#",
      facebook: "#",
      linkedin: "#",
    },
  },
];

const MeetOurAgentsSection = () => {
  return (
    <section className="py-16 px-4" aria-labelledby="agents-heading">
      <div className="text-center mb-12">
        <h2 id="agents-heading" className="text-3xl font-bold">Meet Our Agents</h2>
        <p className="mt-2 text-gray-600 max-w-2xl mx-auto">
          Plotify connects you with top agents who provide personalized assistance for all your real estate needs
        </p>
      </div>

      {/* Stacks on mobile, three columns on larger screens */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {agents.map((agent) => (
          <article
            key={agent.name}
            className="rounded-2xl bg-white p-6 text-center shadow-sm transition-shadow duration-300 hover:shadow-lg"
          >
            <img
              src={agent.image}
              alt={`Portrait of ${agent.name}`}
              className="mx-auto mb-4 h-40 w-40 rounded-full object-cover"
              width={160}
              height={160}
              loading="lazy"
            />
            <h3 className="font-bold">{agent.name}</h3>
            <p className="text-gray-500">{agent.role}</p>
            <p className="mt-2 text-gray-600">{agent.bio}</p>

            <div className="mt-4 flex justify-center space-x-4">
              {(Object.keys(SOCIAL_ICONS) as SocialPlatform[]).map((platform) => (
                <a
                  key={platform}
                  href={agent.social[platform]}
                  aria-label={`${agent.name} on ${SOCIAL_ICONS[platform].label}`}
                  className="opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                >
                  <img src={SOCIAL_ICONS[platform].icon} alt="" className="w-6 h-6" />
                </a>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default MeetOurAgentsSection;
