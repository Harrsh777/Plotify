"use client"

import React, { useState, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const pulse = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
`;

const ContactContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
`;

const SectionTitle = styled.h2`
  text-align: center;
  font-size: 2.5rem;
  color: #2c3e50;
  margin-bottom: 50px;
  position: relative;
  
  &::after {
    content: '';
    position: absolute;
    bottom: -15px;
    left: 50%;
    transform: translateX(-50%);
    width: 80px;
    height: 4px;
    background: linear-gradient(90deg, #3498db, #9b59b6);
    border-radius: 2px;
  }
`;

const CardsContainer = styled.div`
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 30px;
  margin-bottom: 50px;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: center;
  }
`;

const ContactCard = styled.div<{ delay: string }>`
  background: white;
  border-radius: 15px;
  padding: 30px;
  width: calc(33% - 20px);
  text-align: center;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  animation: ${fadeIn} 0.6s ease-out forwards;
  animation-delay: ${props => props.delay};
  opacity: 0;
  border: 1px solid rgba(0, 0, 0, 0.05);
  
  &:hover {
    transform: translateY(-10px);
    box-shadow: 0 15px 35px rgba(0, 0, 0, 0.12);
    
    .card-icon {
      animation: ${pulse} 1.5s infinite;
      background: linear-gradient(135deg, #3498db, #9b59b6);
      color: white;
    }
  }

  @media (max-width: 768px) {
    width: 100%;
    max-width: 400px;
  }
`;

const CardIcon = styled.div`
  width: 70px;
  height: 70px;
  margin: 0 auto 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  background: #f8f9fa;
  border-radius: 50%;
  color: #3498db;
  transition: all 0.3s ease;
`;

const CardHeading = styled.h3`
  margin: 15px 0;
  font-size: 1.4rem;
  color: #2c3e50;
  font-weight: 600;
`;

const CardText = styled.p`
  font-size: 1rem;
  color: #7f8c8d;
  line-height: 1.6;
`;

const MapContainer = styled.div`
  border-radius: 15px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  height: 400px;
  position: relative;
  animation: ${fadeIn} 0.6s ease-out forwards;
  animation-delay: 0.4s;
  opacity: 0;
  border: 1px solid rgba(0, 0, 0, 0.05);

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(
      to bottom,
      rgba(255, 255, 255, 0.1) 0%,
      rgba(255, 255, 255, 0) 100%
    );
    pointer-events: none;
    z-index: 1;
  }
`;

const MapIframe = styled.iframe`
  width: 100%;
  height: 100%;
  border: none;
`;

const ContactButton = styled.a`
  display: inline-block;
  margin-top: 20px;
  padding: 12px 30px;
  background: linear-gradient(135deg, #3498db, #9b59b6);
  color: white;
  border-radius: 50px;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(52, 152, 219, 0.3);
  
  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 20px rgba(52, 152, 219, 0.4);
  }
`;

const ContactSection: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const element = document.getElementById('contact-section');
      if (element) {
        const top = element.getBoundingClientRect().top;
        if (top < window.innerHeight - 100) {
          setIsVisible(true);
          window.removeEventListener('scroll', handleScroll);
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Check on initial render

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <ContactContainer id="contact-section">
      <SectionTitle>Get In Touch</SectionTitle>
      
      <CardsContainer>
        <ContactCard delay={isVisible ? '0.1s' : '0s'}>
          <CardIcon className="card-icon">📞</CardIcon>
          <CardHeading>Call Us</CardHeading>
          <CardText>(+91) 80049 59778</CardText>
          <CardText>We're here for you! Call us anytime to discuss your real estate needs or inquiries.</CardText>
          <ContactButton href="tel:+918004959778">Call Now</ContactButton>
        </ContactCard>
        
        <ContactCard delay={isVisible ? '0.2s' : '0s'}>
          <CardIcon className="card-icon">✉️</CardIcon>
          <CardHeading>Email Us</CardHeading>
          <CardText>amaaz@flatpur.com</CardText>
          <CardText>Have questions? Email us anytime, and our team will respond promptly to assist you.</CardText>
          <ContactButton href="mailto:amaaz@flatpur.com">Send Email</ContactButton>
        </ContactCard>
        
        <ContactCard delay={isVisible ? '0.3s' : '0s'}>
          <CardIcon className="card-icon">📍</CardIcon>
          <CardHeading>Visit Us</CardHeading>
          <CardText>Jajmau, Kanpur</CardText>
          <CardText>Come visit us at Plotify! Our friendly team is ready to help you find your dream property.</CardText>
          <ContactButton href="#map">Get Directions</ContactButton>
        </ContactCard>
      </CardsContainer>
      
      <MapContainer id="map">
        <MapIframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14291.493173692685!2d80.32175812672947!3d26.44992397105252!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x399c389cc2ca99a7%3A0x3928c1dd2be05bc!2sJaunpur%2C%20Uttar%20Pradesh!5e0!3m2!1sen!2sin!4v1694594991213!5m2!1sen!2sin"
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </MapContainer>
    </ContactContainer>
  );
};

export default ContactSection;