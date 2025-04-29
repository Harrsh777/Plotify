"use client"

import { useState } from 'react';
import Head from 'next/head';
import Image from 'next/image';

interface TeamMember {
  id: number;
  name: string;
  role: string;
  bio: string;
  image: string;
  stats: {
    dealsClosed: number;
    experience: string;
    specialty: string;
  };
}

interface Statistic {
  value: string;
  label: string;
  icon: JSX.Element;
}

export default function AboutUs() {
  const [activeTab, setActiveTab] = useState<'story' | 'mission' | 'team'>('story');
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

  const teamMembers: TeamMember[] = [
    {
      id: 1,
      name: "Sarah Johnson",
      role: "Founder & CEO",
      bio: "With over 15 years in real estate, Sarah founded our company with a vision to revolutionize property transactions through technology and personalized service.",
      image: "/team/sarah.jpg",
      stats: {
        dealsClosed: 1200,
        experience: "15+ years",
        specialty: "Luxury Properties"
      }
    },
    {
      id: 2,
      name: "Michael Chen",
      role: "Head of Sales",
      bio: "Michael brings a data-driven approach to real estate, helping clients make informed decisions based on market trends and analytics.",
      image: "/team/michael.jpg",
      stats: {
        dealsClosed: 850,
        experience: "12 years",
        specialty: "Commercial Real Estate"
      }
    },
    {
      id: 3,
      name: "Elena Rodriguez",
      role: "Senior Agent",
      bio: "Elena specializes in first-time home buyers, making the complex process simple and stress-free for her clients.",
      image: "/team/elena.jpg",
      stats: {
        dealsClosed: 600,
        experience: "8 years",
        specialty: "First-Time Buyers"
      }
    },
    {
      id: 4,
      name: "David Wilson",
      role: "Property Manager",
      bio: "David oversees our rental properties, ensuring both landlords and tenants have exceptional experiences.",
      image: "/team/david.jpg",
      stats: {
        dealsClosed: 300,
        experience: "10 years",
        specialty: "Property Management"
      }
    }
  ];

  const statistics: Statistic[] = [
    {
      value: "10K+",
      label: "Properties Sold",
      icon: <HomeIcon />
    },
    {
      value: "$5B+",
      label: "In Transactions",
      icon: <DollarIcon />
    },
    {
      value: "98%",
      label: "Client Satisfaction",
      icon: <HeartIcon />
    },
    {
      value: "25+",
      label: "Years Combined Experience",
      icon: <StarIcon />
    }
  ];

  return (
    <>
      <Head>
        <title>About Us | Premium Real Estate</title>
        <meta name="description" content="Learn about our mission, values, and the team behind Premium Real Estate" />
      </Head>

      {/* Hero Section */}
      {/* Tab Navigation */}
      <div className="bg-white sticky top-0 z-20 shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex justify-center">
            <button
              onClick={() => setActiveTab('story')}
              className={`px-6 py-4 font-medium text-lg transition-colors ${activeTab === 'story' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600 hover:text-blue-500'}`}
            >
              Our Story
            </button>
            <button
              onClick={() => setActiveTab('mission')}
              className={`px-6 py-4 font-medium text-lg transition-colors ${activeTab === 'mission' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600 hover:text-blue-500'}`}
            >
              Mission & Values
            </button>
            <button
              onClick={() => setActiveTab('team')}
              className={`px-6 py-4 font-medium text-lg transition-colors ${activeTab === 'team' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600 hover:text-blue-500'}`}
            >
              Meet the Team
            </button>
          </div>
        </div>
      </div>

      {/* Content Sections */}
      <div className="container mx-auto px-4 py-16">
        {/* Our Story */}
        {activeTab === 'story' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold mb-8 text-center">Building Trust in Real Estate</h2>
            
            <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
              <div>
                <h3 className="text-2xl font-semibold mb-4">From Humble Beginnings</h3>
                <p className="text-gray-600 mb-6">
                  Founded in 2010 with just three agents, Premium Real Estate has grown to become one of the most trusted names in the industry. 
                  What started as a small office downtown has expanded to multiple locations across the state.
                </p>
                <p className="text-gray-600">
                  Our founder, Sarah Johnson, saw an opportunity to create a real estate company that prioritized client needs above all else. 
                  This customer-first approach remains at the heart of everything we do.
                </p>
              </div>
              <div className="relative h-80 rounded-xl overflow-hidden shadow-lg">
                <Image 
                  src="/office-early.jpg" 
                  alt="Our first office"
                  fill
                  className="object-cover"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="relative h-80 rounded-xl overflow-hidden shadow-lg order-last md:order-first">
                <Image 
                  src="/modern-office.jpg" 
                  alt="Our modern office"
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="text-2xl font-semibold mb-4">Where We Are Today</h3>
                <p className="text-gray-600 mb-6">
                  Today, we're a team of over 50 dedicated professionals serving thousands of clients annually. 
                  We've embraced technology to enhance our services while maintaining the personal touch that sets us apart.
                </p>
                <p className="text-gray-600">
                  Our portfolio now includes residential, commercial, and luxury properties, with specialized teams for each market segment.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Mission & Values */}
        {activeTab === 'mission' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold mb-12 text-center">Our Guiding Principles</h2>
            
            <div className="mb-16">
              <h3 className="text-2xl font-semibold mb-6 text-center">Our Mission</h3>
              <p className="text-xl text-gray-700 text-center max-w-3xl mx-auto">
                "To empower people to make confident property decisions through exceptional service, 
                innovative technology, and unparalleled market knowledge."
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              <ValueCard 
                title="Integrity"
                description="We believe in complete transparency and honesty in all our dealings."
                icon={<ShieldIcon />}
              />
              <ValueCard 
                title="Expertise"
                description="Our team continuously educates themselves to provide the best advice."
                icon={<BookIcon />}
              />
              <ValueCard 
                title="Innovation"
                description="We leverage technology to streamline the buying and selling process."
                icon={<LightbulbIcon />}
              />
              <ValueCard 
                title="Community"
                description="We're committed to giving back to the neighborhoods we serve."
                icon={<CommunityIcon />}
              />
              <ValueCard 
                title="Personalization"
                description="Every client receives a tailored experience based on their unique needs."
                icon={<UserIcon />}
              />
              <ValueCard 
                title="Results"
                description="We measure our success by our clients' satisfaction and outcomes."
                icon={<ChartIcon />}
              />
            </div>
          </div>
        )}

        {/* Meet the Team */}
        {activeTab === 'team' && (
          <div>
            <h2 className="text-3xl font-bold mb-12 text-center">Meet Our Expert Team</h2>
            
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
              {teamMembers.map(member => (
                <TeamMemberCard 
                  key={member.id}
                  member={member}
                  onClick={() => setSelectedMember(member)}
                />
              ))}
            </div>

            <div className="bg-gray-50 rounded-xl p-8">
              <h3 className="text-2xl font-semibold mb-8 text-center">By the Numbers</h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {statistics.map((stat, index) => (
                  <StatCard key={index} stat={stat} />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Team Member Modal */}
      {selectedMember && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="relative h-64 w-full">
              <Image
                src={selectedMember.image}
                alt={selectedMember.name}
                fill
                className="object-cover rounded-t-xl"
              />
              <button 
                onClick={() => setSelectedMember(null)}
                className="absolute top-4 right-4 bg-white rounded-full p-2 shadow-md hover:bg-gray-100 transition-colors"
              >
                <XIcon />
              </button>
            </div>
            
            <div className="p-8">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-2xl font-bold">{selectedMember.name}</h3>
                  <p className="text-blue-600 font-medium">{selectedMember.role}</p>
                </div>
                <div className="flex space-x-4">
                  <a href="#" className="text-gray-500 hover:text-blue-500">
                    <LinkedInIcon />
                  </a>
                  <a href="#" className="text-gray-500 hover:text-blue-500">
                    <EmailIcon />
                  </a>
                </div>
              </div>

              <p className="text-gray-700 mb-8">{selectedMember.bio}</p>

              <div className="grid sm:grid-cols-3 gap-6 bg-gray-50 p-6 rounded-lg">
                <div className="text-center">
                  <p className="text-3xl font-bold text-blue-600">{selectedMember.stats.dealsClosed}+</p>
                  <p className="text-gray-600">Deals Closed</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-blue-600">{selectedMember.stats.experience}</p>
                  <p className="text-gray-600">Experience</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-blue-600">{selectedMember.stats.specialty}</p>
                  <p className="text-gray-600">Specialty</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CTA Section */}
      <div className="bg-blue-600 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to find your dream home?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Our team is here to guide you through every step of the process.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button className="bg-white text-blue-600 px-8 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors">
              Contact Us
            </button>
            <button className="bg-transparent border-2 border-white px-8 py-3 rounded-lg font-medium hover:bg-white/10 transition-colors">
              Browse Listings
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

// Component for Value Cards
function ValueCard({ title, description, icon }: { title: string; description: string; icon: JSX.Element }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-100">
      <div className="text-blue-600 mb-4">
        {icon}
      </div>
      <h4 className="text-xl font-semibold mb-2">{title}</h4>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}

// Component for Team Member Cards
function TeamMemberCard({ member, onClick }: { member: TeamMember; onClick: () => void }) {
  return (
    <div 
      className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer group"
      onClick={onClick}
    >
      <div className="relative h-60 w-full">
        <Image
          src={member.image}
          alt={member.name}
          fill
          className="object-cover group-hover:opacity-90 transition-opacity"
        />
      </div>
      <div className="p-4">
        <h4 className="text-lg font-bold">{member.name}</h4>
        <p className="text-blue-600 text-sm">{member.role}</p>
        <p className="text-gray-500 text-sm mt-2 line-clamp-2">{member.bio}</p>
      </div>
    </div>
  );
}

// Component for Stat Cards
function StatCard({ stat }: { stat: Statistic }) {
  return (
    <div className="bg-white rounded-lg p-6 text-center shadow-sm">
      <div className="text-blue-600 mb-4 mx-auto w-12 h-12 flex items-center justify-center">
        {stat.icon}
      </div>
      <p className="text-3xl font-bold mb-2">{stat.value}</p>
      <p className="text-gray-600">{stat.label}</p>
    </div>
  );
}

// Icon Components (Replace with actual icons from your preferred library)
function HomeIcon() { return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>; }
function DollarIcon() { return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>; }
function HeartIcon() { return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>; }
function StarIcon() { return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>; }
function ShieldIcon() { return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>; }
function BookIcon() { return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>; }
function LightbulbIcon() { return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>; }
function CommunityIcon() { return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>; }
function UserIcon() { return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>; }
function ChartIcon() { return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>; }
function XIcon() { return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>; }
function LinkedInIcon() { return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" /></svg>; }
function EmailIcon() { return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>; }