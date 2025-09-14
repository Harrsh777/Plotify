"use client"

import React, { useState } from 'react';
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
  icon: React.JSX.Element;
}

export default function AboutUs() {
  const [activeTab, setActiveTab] = useState<'story' | 'mission' | 'team'>('story');
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

  const teamMembers: TeamMember[] = [
    {
      id: 1,
      name: "Rajesh Verma",
      role: "Founder & CEO",
      bio: "With over 15 years in UP real estate, Rajesh founded Plotify with a vision to simplify property transactions through technology while maintaining local expertise.",
      image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80",
      stats: {
        dealsClosed: 1200,
        experience: "15+ years",
        specialty: "Residential Plots"
      }
    },
    {
      id: 2,
      name: "Priya Singh",
      role: "Head of Sales",
      bio: "Priya brings deep knowledge of UP property markets, helping clients navigate regulations and find the perfect investment opportunities.",
      image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80",
      stats: {
        dealsClosed: 850,
        experience: "10 years",
        specialty: "Commercial Properties"
      }
    },
    {
      id: 3,
      name: "Amit Kumar",
      role: "Senior Agent",
      bio: "Amit specializes in NRI investments, making the process seamless for overseas buyers looking to invest in UP's growing real estate market.",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80",
      stats: {
        dealsClosed: 600,
        experience: "8 years",
        specialty: "NRI Investments"
      }
    },
    {
      id: 4,
      name: "Neha Sharma",
      role: "Property Manager",
      bio: "Neha oversees our rental properties across UP, ensuring both landlords and tenants have smooth experiences with local compliance.",
      image: "https://images.unsplash.com/photo-1554151228-14d9def656e4?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80",
      stats: {
        dealsClosed: 300,
        experience: "7 years",
        specialty: "Property Management"
      }
    }
  ];

  const statistics: Statistic[] = [
    {
      value: "5K+",
      label: "Properties Listed",
      icon: <HomeIcon />
    },
    {
      value: "₹500Cr+",
      label: "In Transactions",
      icon: <DollarIcon />
    },
    {
      value: "97%",
      label: "Client Satisfaction",
      icon: <HeartIcon />
    },
    {
      value: "40+",
      label: "Years Combined Experience",
      icon: <StarIcon />
    }
  ];

  return (
    <>
      <Head>
        <title>About Us | Plotify - Premier Real Estate in UP</title>
        <meta name="description" content="Learn about Plotify's mission, values, and the team revolutionizing UP's real estate market" />
      </Head>

      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-blue-900 to-blue-700 text-white py-20">
        <div className="absolute inset-0 bg-black/30">
          <Image 
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80"
            alt="Luxury property"
            fill
            className="object-cover"
          />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">Redefining Real Estate in Uttar Pradesh</h1>
            <p className="text-xl md:text-2xl mb-8">Plotify combines local expertise with modern technology to transform your property journey</p>
          </div>
        </div>
      </div>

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
            <h2 className="text-3xl font-bold mb-8 text-center">Building Trust in UP's Real Estate</h2>
            
            <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
              <div>
                <h3 className="text-2xl font-semibold mb-4">From Local Roots to Statewide Presence</h3>
                <p className="text-gray-600 mb-6">
                  Founded in 2015 in Lucknow, Plotify started as a small team passionate about bringing transparency to UP's property market. 
                  What began with just three agents has grown to become one of the most trusted names across Uttar Pradesh.
                </p>
                <p className="text-gray-600">
                  Our founder, Rajesh Verma, recognized the need for a modern approach that combines local knowledge with technology to serve both urban and rural property needs.
                </p>
              </div>
              <div className="relative h-80 rounded-xl overflow-hidden shadow-lg">
                <Image 
                  src="https://images.unsplash.com/photo-1521791136064-7986c2920216?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80" 
                  alt="Our first office in Lucknow"
                  fill
                  className="object-cover"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="relative h-80 rounded-xl overflow-hidden shadow-lg order-last md:order-first">
                <Image 
                  src="https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=500&q=80" 
                  alt="Our modern office"
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="text-2xl font-semibold mb-4">Serving All of Uttar Pradesh</h3>
                <p className="text-gray-600 mb-6">
                  Today, we're a team of over 75 professionals serving clients across major cities like Lucknow, Kanpur, Varanasi, and Agra, 
                  as well as emerging markets in smaller towns and rural areas.
                </p>
                <p className="text-gray-600">
                  We've developed specialized expertise in UP's unique property regulations, land records, and development trends to give our clients an unmatched advantage.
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
                "To empower UP's residents and investors with transparent, technology-driven real estate solutions that honor local context while embracing modern innovation."
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              <ValueCard 
                title="Local Expertise"
                description="Deep understanding of UP's property laws, regulations, and market dynamics."
                icon={<ShieldIcon />}
              />
              <ValueCard 
                title="Tech-Enabled"
                description="Digital tools for seamless documentation, verification, and transactions."
                icon={<LightbulbIcon />}
              />
              <ValueCard 
                title="Rural Inclusion"
                description="Special focus on serving UP's rural and semi-urban property markets."
                icon={<CommunityIcon />}
              />
              <ValueCard 
                title="Transparency"
                description="Clear pricing, honest advice, and no hidden costs in all dealings."
                icon={<BookIcon />}
              />
              <ValueCard 
                title="NRI Focus"
                description="Dedicated services for NRIs investing in UP properties."
                icon={<UserIcon />}
              />
              <ValueCard 
                title="Growth Partners"
                description="We measure success by how we contribute to our clients' prosperity."
                icon={<ChartIcon />}
              />
            </div>
          </div>
        )}

        {/* Meet the Team */}
        {activeTab === 'team' && (
          <div>
            <h2 className="text-3xl font-bold mb-12 text-center">Meet Our UP Property Experts</h2>
            
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
              {teamMembers.map(member => (
                <TeamMemberCard 
                  key={member.id}
                  member={member}
                  onClick={() => setSelectedMember(member)}
                />
              ))}
            </div>

            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-8 shadow-inner">
              <h3 className="text-2xl font-semibold mb-8 text-center">Plotify in Numbers</h3>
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
      <div className="bg-gradient-to-r from-blue-700 to-blue-900 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to invest in UP's real estate?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Our local experts will guide you through every step of your property journey in Uttar Pradesh.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button className="bg-white text-blue-600 px-8 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors shadow-lg hover:shadow-xl">
              Contact Our Team
            </button>
            <button className="bg-transparent border-2 border-white px-8 py-3 rounded-lg font-medium hover:bg-white/10 transition-colors shadow-lg hover:shadow-xl">
              Explore UP Properties
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

// Component for Value Cards
function ValueCard({ title, description, icon }: { title: string; description: string; icon: React.JSX.Element }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-100 hover:border-blue-100 group">
      <div className="text-blue-600 mb-4 group-hover:text-blue-700 transition-colors">
        {icon}
      </div>
      <h4 className="text-xl font-semibold mb-2 group-hover:text-blue-600 transition-colors">{title}</h4>
      <p className="text-gray-600 group-hover:text-gray-700 transition-colors">{description}</p>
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
        <h4 className="text-lg font-bold group-hover:text-blue-600 transition-colors">{member.name}</h4>
        <p className="text-blue-600 text-sm">{member.role}</p>
        <p className="text-gray-500 text-sm mt-2 line-clamp-2">{member.bio}</p>
      </div>
    </div>
  );
}

// Component for Stat Cards
function StatCard({ stat }: { stat: Statistic }) {
  return (
    <div className="bg-white rounded-lg p-6 text-center shadow-sm hover:shadow-md transition-shadow hover:border-blue-100 border border-transparent">
      <div className="text-blue-600 mb-4 mx-auto w-12 h-12 flex items-center justify-center">
        {stat.icon}
      </div>
      <p className="text-3xl font-bold mb-2 text-blue-700">{stat.value}</p>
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