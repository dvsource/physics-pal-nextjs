import { PhysicsTopic } from '@/types/physics';

export const physicsTopics: PhysicsTopic[] = [
  {
    id: 'measurements',
    name: 'Measurements & Units',
    progress: 65,
    color: 'topic-mechanics',
    subtopics: ['SI Units', 'Dimensional Analysis', 'Errors & Uncertainties', 'Scalars & Vectors'],
    unitNumber: 1
  },
  {
    id: 'mechanics',
    name: 'Mechanics',
    progress: 45,
    color: 'topic-mechanics',
    subtopics: ['Kinematics', 'Dynamics', 'Work & Energy', 'Momentum', 'Rotational Motion'],
    unitNumber: 2
  },
  {
    id: 'oscillations',
    name: 'Oscillations & Waves',
    progress: 30,
    color: 'topic-waves',
    subtopics: ['Simple Harmonic Motion', 'Wave Properties', 'Superposition', 'Doppler Effect'],
    unitNumber: 3,
    isNew: true
  },
  {
    id: 'thermal',
    name: 'Thermal Physics',
    progress: 20,
    color: 'topic-thermal',
    subtopics: ['Temperature', 'Heat Transfer', 'Kinetic Theory', 'Thermodynamics'],
    unitNumber: 4
  },
  {
    id: 'gravitational',
    name: 'Gravitational Fields',
    progress: 55,
    color: 'topic-fields',
    subtopics: ['Newton\'s Law', 'Gravitational Potential', 'Satellite Motion', 'Orbits'],
    unitNumber: 5
  },
  {
    id: 'electric-fields',
    name: 'Electric Fields',
    progress: 40,
    color: 'topic-electricity',
    subtopics: ['Coulomb\'s Law', 'Electric Potential', 'Field Lines', 'Capacitance'],
    unitNumber: 6
  },
  {
    id: 'current',
    name: 'Current Electricity',
    progress: 75,
    color: 'topic-electricity',
    subtopics: ['Ohm\'s Law', 'Kirchhoff\'s Laws', 'EMF & Internal Resistance', 'Potentiometer'],
    unitNumber: 7
  },
  {
    id: 'electromagnetism',
    name: 'Electromagnetism',
    progress: 15,
    color: 'topic-electricity',
    subtopics: ['Magnetic Fields', 'Force on Current', 'Magnetic Materials', 'Hall Effect'],
    unitNumber: 8,
    isNew: true
  },
  {
    id: 'em-induction',
    name: 'Electromagnetic Induction',
    progress: 10,
    color: 'topic-electricity',
    subtopics: ['Faraday\'s Law', 'Lenz\'s Law', 'AC Generators', 'Transformers'],
    unitNumber: 9
  },
  {
    id: 'electronics',
    name: 'Electronics',
    progress: 25,
    color: 'topic-electricity',
    subtopics: ['Semiconductors', 'Diodes', 'Transistors', 'Logic Gates', 'Op-Amps'],
    unitNumber: 10
  },
  {
    id: 'optics',
    name: 'Light & Optics',
    progress: 50,
    color: 'topic-waves',
    subtopics: ['Reflection', 'Refraction', 'Interference', 'Diffraction', 'Polarization'],
    unitNumber: 11
  },
  {
    id: 'atomic',
    name: 'Atomic & Nuclear Physics',
    progress: 35,
    color: 'topic-nuclear',
    subtopics: ['Atomic Models', 'Radioactivity', 'Nuclear Reactions', 'Mass-Energy'],
    unitNumber: 12
  },
  {
    id: 'communication',
    name: 'Communication',
    progress: 5,
    color: 'topic-waves',
    subtopics: ['Modulation', 'Signal Processing', 'Fiber Optics', 'Satellite Comm'],
    unitNumber: 13,
    isNew: true
  },
  {
    id: 'cosmology',
    name: 'Cosmology',
    progress: 0,
    color: 'topic-fields',
    subtopics: ['Stars', 'Hubble\'s Law', 'Big Bang', 'Dark Matter'],
    unitNumber: 14
  }
];
