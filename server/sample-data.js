const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const Worker = require('./models/Worker');

// Sample worker data
const sampleWorkers = [
  {
    name: "Rajesh Kumar",
    contact: "+91-9876543210",
    category: "plumber",
    subcategory: "residential",
    description: "Experienced plumber with 8 years of experience in residential plumbing. Specializes in pipe fitting, drainage systems, and water heater installation.",
    location: "Delhi",
    experienceYears: 8,
    hourlyRate: 500,
    skills: ["pipe fitting", "drainage", "water heaters", "bathroom fixtures"],
    availabilityStatus: true,
    rating: 4.5
  },
  {
    name: "Amit Singh",
    contact: "+91-8765432109",
    category: "electrician",
    subcategory: "residential",
    description: "Certified electrician with 6 years of experience. Expert in wiring, electrical repairs, and safety installations.",
    location: "Mumbai",
    experienceYears: 6,
    hourlyRate: 600,
    skills: ["wiring", "electrical repairs", "safety installations", "lighting"],
    availabilityStatus: true,
    rating: 4.8
  },
  {
    name: "Suresh Patel",
    contact: "+91-7654321098",
    category: "carpenter",
    subcategory: "furniture",
    description: "Skilled carpenter with 10 years of experience in furniture making and repairs. Creates custom wooden furniture and fixtures.",
    location: "Bangalore",
    experienceYears: 10,
    hourlyRate: 450,
    skills: ["furniture making", "wood carving", "repairs", "custom designs"],
    availabilityStatus: true,
    rating: 4.6
  },
  {
    name: "Lakshmi Devi",
    contact: "+91-6543210987",
    category: "cleaner",
    subcategory: "house",
    description: "Professional house cleaner with 5 years of experience. Provides deep cleaning, regular maintenance, and specialized cleaning services.",
    location: "Chennai",
    experienceYears: 5,
    hourlyRate: 300,
    skills: ["deep cleaning", "regular maintenance", "kitchen cleaning", "bathroom cleaning"],
    availabilityStatus: true,
    rating: 4.7
  },
  {
    name: "Ramesh Verma",
    contact: "+91-5432109876",
    category: "mechanic",
    subcategory: "car",
    description: "Automotive mechanic with 12 years of experience. Specializes in car repairs, engine diagnostics, and preventive maintenance.",
    location: "Pune",
    experienceYears: 12,
    hourlyRate: 700,
    skills: ["engine repair", "diagnostics", "preventive maintenance", "brake systems"],
    availabilityStatus: false,
    rating: 4.9
  },
  {
    name: "Priya Sharma",
    contact: "+91-4321098765",
    category: "cook",
    subcategory: "home",
    description: "Home cook with 7 years of experience. Specializes in Indian cuisine, meal preparation, and catering for small events.",
    location: "Hyderabad",
    experienceYears: 7,
    hourlyRate: 400,
    skills: ["Indian cuisine", "meal preparation", "catering", "dietary restrictions"],
    availabilityStatus: true,
    rating: 4.4
  },
  {
    name: "Vikram Malhotra",
    contact: "+91-3210987654",
    category: "driver",
    subcategory: "personal",
    description: "Professional driver with 9 years of experience. Safe driver with knowledge of local routes and traffic patterns.",
    location: "Delhi",
    experienceYears: 9,
    hourlyRate: 350,
    skills: ["safe driving", "local routes", "traffic knowledge", "vehicle maintenance"],
    availabilityStatus: true,
    rating: 4.3
  },
  {
    name: "Sunita Reddy",
    contact: "+91-2109876543",
    category: "gardener",
    subcategory: "lawn",
    description: "Experienced gardener with 6 years of experience. Specializes in lawn maintenance, landscaping, and plant care.",
    location: "Mumbai",
    experienceYears: 6,
    hourlyRate: 350,
    skills: ["lawn maintenance", "landscaping", "plant care", "irrigation"],
    availabilityStatus: true,
    rating: 4.5
  }
];

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/kaamMitra', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ Connected to MongoDB'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Function to add sample data
const addSampleData = async () => {
  try {
    // Clear existing workers
    await Worker.deleteMany({});
    console.log('🗑️ Cleared existing workers');

    // Add sample workers
    const workers = await Worker.insertMany(sampleWorkers);
    console.log(`✅ Added ${workers.length} sample workers`);

    console.log('\n📋 Sample Workers Added:');
    workers.forEach(worker => {
      console.log(`- ${worker.name} (${worker.category}) - ${worker.location}`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error adding sample data:', error);
    process.exit(1);
  }
};

// Run the script
addSampleData(); 