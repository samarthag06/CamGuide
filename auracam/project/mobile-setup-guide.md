# AuraCam Mobile Development Setup

## 🎯 Problem: Mobile Sensors Need HTTPS
Your AuraCam project needs:
- ✅ **Camera access** (requires HTTPS)
- ✅ **IMU sensors** (device orientation - requires HTTPS)
- ✅ **Real-time data** (yaw, pitch, roll for Scan/Guide modes)

## 🚀 Solution 1: Chrome Development Flags (Easiest)

### Step 1: Enable Chrome Flags on Mobile
1. **Open Chrome** on your mobile
2. **Go to**: `chrome://flags`
3. **Search for**: "Insecure origins"
4. **Enable**: "Insecure origins treated as secure"
5. **Add your IP**: `http://192.168.31.151:5173`
6. **Restart Chrome**

### Step 2: Start Development Server
```bash
npm run dev -- --host
```

### Step 3: Access on Mobile
- **URL**: `http://192.168.31.151:5173`
- **Camera**: Will work with flags
- **Sensors**: Will work with flags
- **All features**: Full AuraCam experience

## 🚀 Solution 2: Production Deployment (Recommended)

### Quick Deploy to Vercel:
```bash
npm run build
npx vercel --prod
```

### Benefits:
- ✅ **Automatic HTTPS**
- ✅ **Mobile sensors work**
- ✅ **Camera permissions work**
- ✅ **Real production URL**
- ✅ **No setup needed**

## 🚀 Solution 3: Local HTTPS with mkcert

### Install mkcert:
```bash
winget install FiloSottile.mkcert
mkcert -install
mkcert localhost 192.168.31.151
```

### Start HTTPS server:
```bash
npm run dev -- --https --host
```

### Access on mobile:
- **URL**: `https://192.168.31.151:5173`
- **Sensors**: Full IMU access
- **Camera**: Full camera access

## 📱 Why Mobile Sensors Are Important:

Your AuraCam features that need IMU data:
- **Scan Mode**: Rotate phone to analyze environment from different angles
- **Guide Mode**: Use device orientation to show direction arrows
- **Horizon Leveling**: Use roll data for horizon line
- **Composition**: Use pitch/yaw for subject positioning

## 🎯 Recommended Approach:

1. **Use Chrome flags** for quick development
2. **Deploy to production** when ready for testing
3. **Use local HTTPS** for advanced development

The mobile sensors are essential for the core AuraCam experience!
