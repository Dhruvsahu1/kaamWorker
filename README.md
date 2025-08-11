# KaamMitra

A full-stack MERN (MongoDB, Express.js, React, Node.js) application built with modern web technologies.

## 🚀 Tech Stack

- **Frontend**: React 18 + Vite + TailwindCSS
- **Backend**: Node.js + Express.js
- **Database**: MongoDB
- **Environment**: dotenv for configuration

## 📁 Project Structure

```
kaamWorker/
├── client/                 # React frontend
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   └── vercel.json
├── server/                 # Node.js backend
│   ├── routes/
│   ├── models/
│   ├── middleware/
│   ├── config/
│   ├── package.json
│   ├── server.js
│   ├── render.yaml
│   └── railway.json
├── .env.example
├── .gitignore
└── README.md
```

## 🛠️ Local Development Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- npm or yarn
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd kaamWorker
   ```

2. **Initialize Git repository**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   ```

3. **Install dependencies**
   ```bash
   # Install backend dependencies
   cd server
   npm install
   
   # Install frontend dependencies
   cd ../client
   npm install
   ```

4. **Environment Setup**
   ```bash
   # Copy environment variables
   cp env.example .env
   
   # Edit .env file with your configuration
   ```

5. **Database Setup**
   - Set up MongoDB (local or Atlas)
   - Update the connection string in `.env`

### Running the Application

1. **Start the backend server**
   ```bash
   cd server
   npm run dev
   ```
   Server will run on `http://localhost:5000`

2. **Start the frontend development server**
   ```bash
   cd client
   npm run dev
   ```
   Frontend will run on `http://localhost:5173`

## 🚀 Deployment

### Frontend Deployment (Vercel)

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

2. **Deploy to Vercel**
   - Go to [Vercel](https://vercel.com)
   - Sign up/Login with GitHub
   - Click "New Project"
   - Import your GitHub repository
   - Set the following configuration:
     - **Framework Preset**: Vite
     - **Root Directory**: `client`
     - **Build Command**: `npm run build`
     - **Output Directory**: `dist`
   - Add environment variable:
     - `VITE_API_URL`: Your backend URL (e.g., `https://your-backend.onrender.com`)

3. **Deploy**
   - Click "Deploy"
   - Vercel will automatically build and deploy your frontend

### Backend Deployment (Render)

1. **Prepare for deployment**
   - Ensure your `server/package.json` has the correct start script
   - Make sure all environment variables are properly configured

2. **Deploy to Render**
   - Go to [Render](https://render.com)
   - Sign up/Login with GitHub
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Configure the service:
     - **Name**: `kaam-mitra-backend`
     - **Environment**: `Node`
     - **Build Command**: `npm install`
     - **Start Command**: `npm start`
     - **Root Directory**: `server`

3. **Environment Variables**
   Add the following environment variables in Render:
   ```
   NODE_ENV=production
   PORT=10000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRE=7d
   CLIENT_URL=https://your-frontend-url.vercel.app
   ```

4. **Deploy**
   - Click "Create Web Service"
   - Render will automatically build and deploy your backend

### Alternative Backend Deployment (Railway)

1. **Deploy to Railway**
   - Go to [Railway](https://railway.app)
   - Sign up/Login with GitHub
   - Click "New Project" → "Deploy from GitHub repo"
   - Select your repository
   - Set the root directory to `server`

2. **Environment Variables**
   Add the same environment variables as Render:
   ```
   NODE_ENV=production
   PORT=10000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRE=7d
   CLIENT_URL=https://your-frontend-url.vercel.app
   ```

3. **Deploy**
   - Railway will automatically detect the Node.js app and deploy it

## 🔧 Available Scripts

### Backend (server/)
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests

### Frontend (client/)
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## 📝 Environment Variables

### Local Development (.env)
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/kaamMitra

# JWT Secret (for authentication)
JWT_SECRET=your_jwt_secret_here

# Frontend URL (for CORS)
CLIENT_URL=http://localhost:5173
```

### Production Environment Variables
```env
NODE_ENV=production
PORT=10000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRE=7d
CLIENT_URL=https://your-frontend-url.vercel.app
```

## 🔗 Deployment URLs

After deployment, your application will be available at:
- **Frontend**: `https://your-app-name.vercel.app`
- **Backend**: `https://your-backend-name.onrender.com` or `https://your-backend-name.railway.app`

## 🛡️ Security Considerations

1. **Environment Variables**: Never commit `.env` files to version control
2. **JWT Secret**: Use a strong, unique secret for production
3. **CORS**: Configure CORS properly for production domains
4. **MongoDB**: Use MongoDB Atlas for production with proper security settings

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support, please open an issue in the repository or contact the development team. 