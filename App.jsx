import React, { useState, useEffect } from 'react';
import { User, Trophy, Target, TrendingUp, Award, Flame, CheckCircle, Circle, Menu, X, Swords, Clock, Gift, Users, Zap, Shield } from 'lucide-react';

const SelfLevelingSystem = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ username: '', password: '' });
  const [isRegistering, setIsRegistering] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [users, setUsers] = useState({});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dungeonMode, setDungeonMode] = useState(null);
  const [dungeonTimer, setDungeonTimer] = useState(0);
  const [showLevelUpModal, setShowLevelUpModal] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const usersData = await window.storage.get('users');
        if (usersData) {
          setUsers(JSON.parse(usersData.value));
        }
      } catch (err) {
        console.log('No saved data found');
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    if (Object.keys(users).length > 0) {
      window.storage.set('users', JSON.stringify(users)).catch(err => console.error('Save error:', err));
    }
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      const updatedUsers = { ...users, [currentUser.username]: currentUser };
      setUsers(updatedUsers);
    }
  }, [currentUser]);

  useEffect(() => {
    let interval;
    if (dungeonMode && dungeonTimer > 0) {
      interval = setInterval(() => {
        setDungeonTimer(prev => {
          if (prev <= 1) {
            completeDungeon();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [dungeonMode, dungeonTimer]);

  const defaultDailyQuests = [
    { id: 1, title: '20 Push-ups', completed: false, xp: 50, icon: '💪' },
    { id: 2, title: 'Drink 2L Water', completed: false, xp: 30, icon: '💧' },
    { id: 3, title: 'Eat Meals On Time', completed: false, xp: 40, icon: '🍱' },
    { id: 4, title: 'Read 15 Minutes', completed: false, xp: 35, icon: '📚' },
    { id: 5, title: 'Clean Your Room', completed: false, xp: 45, icon: '✨' },
    { id: 6, title: 'Sleep 8 Hours', completed: false, xp: 60, icon: '😴' }
  ];

  const defaultWeeklyQuests = [
    { id: 1, title: 'Complete All Daily Quests 5 Days', completed: false, xp: 300, progress: 0, target: 5, icon: '🎯' },
    { id: 2, title: 'Exercise 3 Times This Week', completed: false, xp: 250, progress: 0, target: 3, icon: '🏃' },
    { id: 3, title: 'Study 10 Hours Total', completed: false, xp: 400, progress: 0, target: 10, icon: '📖' }
  ];

  const dungeonTypes = [
    { id: 'workout', name: 'Training Grounds', duration: 1800, xp: 150, reward: 'Power Gem', icon: '⚔️' },
    { id: 'study', name: 'Knowledge Tower', duration: 1800, xp: 180, reward: 'Wisdom Scroll', icon: '📜' },
    { id: 'clean', name: 'Chaos Dungeon', duration: 1800, xp: 120, reward: 'Order Crystal', icon: '💎' }
  ];

  const ranks = ['E', 'D', 'C', 'B', 'A', 'S'];
  const rankRequirements = {
    E: { level: 1, streak: 0 },
    D: { level: 5, streak: 3 },
    C: { level: 10, streak: 7 },
    B: { level: 20, streak: 14 },
    A: { level: 35, streak: 21 },
    S: { level: 50, streak: 30 }
  };

  const handleLogin = () => {
    if (users[loginForm.username] && users[loginForm.username].password === loginForm.password) {
      setCurrentUser(users[loginForm.username]);
    } else {
      alert('⚠️ Invalid credentials! Try again, hunter.');
    }
  };

  const handleRegister = () => {
    if (!registerForm.username || !registerForm.password) {
      alert('⚠️ Please fill in all fields to awaken your powers!');
      return;
    }
    if (users[registerForm.username]) {
      alert('⚠️ A hunter with that name already exists!');
      return;
    }
    const newUser = {
      username: registerForm.username,
      password: registerForm.password,
      level: 1,
      xp: 0,
      xpToNext: 100,
      rank: 'E',
      streak: 0,
      dailyQuests: defaultDailyQuests,
      weeklyQuests: defaultWeeklyQuests,
      lastLogin: new Date().toDateString(),
      inventory: [],
      dungeonsCompleted: 0
    };
    setUsers({ ...users, [registerForm.username]: newUser });
    setCurrentUser(newUser);
  };

  const calculateRank = (level, streak) => {
    for (let i = ranks.length - 1; i >= 0; i--) {
      const rank = ranks[i];
      if (level >= rankRequirements[rank].level && streak >= rankRequirements[rank].streak) {
        return rank;
      }
    }
    return 'E';
  };

  const toggleDailyQuest = (questId) => {
    const updatedQuests = currentUser.dailyQuests.map(q => 
      q.id === questId ? { ...q, completed: !q.completed } : q
    );
    
    const quest = updatedQuests.find(q => q.id === questId);
    let newXp = currentUser.xp;
    let newLevel = currentUser.level;
    let newXpToNext = currentUser.xpToNext;
    let leveledUp = false;
    
    if (quest.completed) {
      newXp += quest.xp;
      while (newXp >= newXpToNext) {
        newXp -= newXpToNext;
        newLevel++;
        newXpToNext = Math.floor(newXpToNext * 1.5);
        leveledUp = true;
      }
    }

    const newRank = calculateRank(newLevel, currentUser.streak);

    const updatedUser = {
      ...currentUser,
      dailyQuests: updatedQuests,
      xp: newXp,
      level: newLevel,
      xpToNext: newXpToNext,
      rank: newRank
    };
    
    setCurrentUser(updatedUser);
    if (leveledUp) setShowLevelUpModal(true);
  };

  const startDungeon = (dungeon) => {
    setDungeonMode(dungeon);
    setDungeonTimer(dungeon.duration);
  };

  const completeDungeon = () => {
    if (!dungeonMode) return;
    
    let newXp = currentUser.xp + dungeonMode.xp;
    let newLevel = currentUser.level;
    let newXpToNext = currentUser.xpToNext;
    let leveledUp = false;
    
    while (newXp >= newXpToNext) {
      newXp -= newXpToNext;
      newLevel++;
      newXpToNext = Math.floor(newXpToNext * 1.5);
      leveledUp = true;
    }

    const newInventory = [...currentUser.inventory, dungeonMode.reward];
    const newRank = calculateRank(newLevel, currentUser.streak);

    const updatedUser = {
      ...currentUser,
      xp: newXp,
      level: newLevel,
      xpToNext: newXpToNext,
      rank: newRank,
      inventory: newInventory,
      dungeonsCompleted: currentUser.dungeonsCompleted + 1
    };
    
    setCurrentUser(updatedUser);
    setDungeonMode(null);
    if (leveledUp) setShowLevelUpModal(true);
  };

  const cancelDungeon = () => {
    setDungeonMode(null);
    setDungeonTimer(0);
  };

  const getRankColor = (rank) => {
    const colors = {
      E: 'from-gray-600 via-gray-700 to-gray-900',
      D: 'from-green-600 via-green-700 to-green-900',
      C: 'from-blue-600 via-blue-700 to-blue-900',
      B: 'from-purple-600 via-purple-700 to-purple-900',
      A: 'from-yellow-500 via-yellow-600 to-orange-700',
      S: 'from-red-500 via-pink-600 to-purple-700'
    };
    return colors[rank] || colors.E;
  };

  const getRankGlow = (rank) => {
    const glows = {
      E: 'shadow-gray-500/50',
      D: 'shadow-green-500/50',
      C: 'shadow-blue-500/50',
      B: 'shadow-purple-500/50',
      A: 'shadow-yellow-500/50',
      S: 'shadow-red-500/50'
    };
    return glows[rank] || glows.E;
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-black relative overflow-hidden flex items-center justify-center p-4">
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;700;900&family=Rajdhani:wght@300;400;500;600;700&display=swap');
          * { font-family: 'Rajdhani', sans-serif; }
          .title-font { font-family: 'Orbitron', sans-serif; }
        `}</style>
        
        {/* Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-blue-950 to-black"></div>
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(59, 130, 246, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(147, 51, 234, 0.1) 0%, transparent 50%)',
          animation: 'pulse 4s ease-in-out infinite'
        }}></div>
        
        {/* Floating Particles */}
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-blue-400 rounded-full opacity-50"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animation: `float ${5 + Math.random() * 10}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 5}s`
            }}
          ></div>
        ))}

        <style>{`
          @keyframes float {
            0%, 100% { transform: translateY(0px) translateX(0px); opacity: 0.3; }
            50% { transform: translateY(-20px) translateX(10px); opacity: 0.8; }
          }
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
          @keyframes glow {
            0%, 100% { box-shadow: 0 0 20px rgba(59, 130, 246, 0.5), 0 0 40px rgba(59, 130, 246, 0.3); }
            50% { box-shadow: 0 0 30px rgba(59, 130, 246, 0.8), 0 0 60px rgba(59, 130, 246, 0.5); }
          }
        `}</style>

        <div className="w-full max-w-md relative z-10">
          <div className="text-center mb-8">
            <h1 className="title-font text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-300 to-purple-500 mb-3 tracking-wider drop-shadow-[0_0_30px_rgba(59,130,246,0.8)]" style={{ textShadow: '0 0 20px rgba(59,130,246,0.5)' }}>
              SELF-LEVELING
            </h1>
            <div className="flex items-center justify-center space-x-2 mb-2">
              <div className="h-px w-12 bg-gradient-to-r from-transparent to-blue-500"></div>
              <p className="text-cyan-300 text-lg font-bold tracking-widest">SYSTEM</p>
              <div className="h-px w-12 bg-gradient-to-l from-transparent to-blue-500"></div>
            </div>
            <p className="text-blue-400 text-sm tracking-wide">AWAKEN YOUR TRUE POTENTIAL</p>
          </div>

          <div className="relative" style={{ animation: 'glow 3s ease-in-out infinite' }}>
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg blur-xl opacity-30"></div>
            <div className="relative bg-black bg-opacity-80 backdrop-blur-xl rounded-lg border-2 border-blue-500 shadow-2xl p-8">
              {!isRegistering ? (
                <div className="space-y-5">
                  <div className="text-center">
                    <h2 className="title-font text-3xl font-bold text-white mb-2 tracking-wider">HUNTER LOGIN</h2>
                    <div className="h-1 w-20 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto rounded-full"></div>
                  </div>
                  <input
                    type="text"
                    placeholder="HUNTER ID"
                    value={loginForm.username}
                    onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                    onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                    className="w-full px-5 py-4 bg-gray-900 bg-opacity-80 text-white text-lg rounded-lg border-2 border-blue-500 focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_20px_rgba(59,130,246,0.5)] transition-all placeholder-gray-500 font-semibold tracking-wide"
                  />
                  <input
                    type="password"
                    placeholder="ACCESS CODE"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                    className="w-full px-5 py-4 bg-gray-900 bg-opacity-80 text-white text-lg rounded-lg border-2 border-blue-500 focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_20px_rgba(59,130,246,0.5)] transition-all placeholder-gray-500 font-semibold tracking-wide"
                  />
                  <button
                    onClick={handleLogin}
                    className="w-full py-4 bg-gradient-to-r from-blue-600 via-blue-500 to-purple-600 text-white text-lg font-bold rounded-lg hover:from-blue-500 hover:via-cyan-500 hover:to-purple-500 transition-all transform hover:scale-105 shadow-[0_0_30px_rgba(59,130,246,0.4)] hover:shadow-[0_0_40px_rgba(59,130,246,0.6)] tracking-widest title-font"
                  >
                    ⚡ ENTER SYSTEM
                  </button>
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-700"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-4 bg-black text-gray-400">OR</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsRegistering(true)}
                    className="w-full py-3 text-cyan-400 hover:text-cyan-300 text-base font-semibold hover:bg-blue-900 hover:bg-opacity-20 rounded-lg transition-all border border-transparent hover:border-cyan-500 tracking-wide"
                  >
                    🌟 REGISTER NEW HUNTER
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="text-center">
                    <h2 className="title-font text-3xl font-bold text-white mb-2 tracking-wider">CREATE HUNTER</h2>
                    <div className="h-1 w-20 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto rounded-full"></div>
                  </div>
                  <input
                    type="text"
                    placeholder="CHOOSE HUNTER NAME"
                    value={registerForm.username}
                    onChange={(e) => setRegisterForm({ ...registerForm, username: e.target.value })}
                    onKeyPress={(e) => e.key === 'Enter' && handleRegister()}
                    className="w-full px-5 py-4 bg-gray-900 bg-opacity-80 text-white text-lg rounded-lg border-2 border-blue-500 focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_20px_rgba(59,130,246,0.5)] transition-all placeholder-gray-500 font-semibold tracking-wide"
                  />
                  <input
                    type="password"
                    placeholder="SET ACCESS CODE"
                    value={registerForm.password}
                    onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                    onKeyPress={(e) => e.key === 'Enter' && handleRegister()}
                    className="w-full px-5 py-4 bg-gray-900 bg-opacity-80 text-white text-lg rounded-lg border-2 border-blue-500 focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_20px_rgba(59,130,246,0.5)] transition-all placeholder-gray-500 font-semibold tracking-wide"
                  />
                  <button
                    onClick={handleRegister}
                    className="w-full py-4 bg-gradient-to-r from-purple-600 via-pink-500 to-blue-600 text-white text-lg font-bold rounded-lg hover:from-purple-500 hover:via-pink-400 hover:to-blue-500 transition-all transform hover:scale-105 shadow-[0_0_30px_rgba(147,51,234,0.4)] hover:shadow-[0_0_40px_rgba(147,51,234,0.6)] tracking-widest title-font"
                  >
                    ⚔️ AWAKEN POWERS
                  </button>
                  <button
                    onClick={() => setIsRegistering(false)}
                    className="w-full py-3 text-gray-400 hover:text-white text-base font-semibold hover:bg-gray-800 hover:bg-opacity-50 rounded-lg transition-all tracking-wide"
                  >
                    ← BACK TO LOGIN
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;700;900&family=Rajdhani:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Rajdhani', sans-serif; }
        .title-font { font-family: 'Orbitron', sans-serif; }
        @keyframes slideIn {
          from { transform: translateX(-100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-in { animation: slideIn 0.5s ease-out; }
        .animate-fade-in { animation: fadeIn 0.5s ease-out; }
      `}</style>

      {/* Background Effects */}
      <div className="fixed inset-0 bg-gradient-to-br from-gray-900 via-blue-950 to-black -z-10"></div>
      <div className="fixed inset-0 -z-10" style={{
        backgroundImage: 'radial-gradient(circle at 30% 50%, rgba(59, 130, 246, 0.15) 0%, transparent 50%), radial-gradient(circle at 70% 80%, rgba(147, 51, 234, 0.15) 0%, transparent 50%)'
      }}></div>

      {/* Level Up Modal */}
      {showLevelUpModal && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-gradient-to-br from-yellow-500 via-orange-500 to-red-600 p-1 rounded-2xl shadow-2xl shadow-yellow-500/50 animate-fade-in">
            <div className="bg-black p-8 rounded-2xl text-center">
              <div className="text-6xl mb-4 animate-bounce">⚡</div>
              <h2 className="title-font text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500 mb-2">LEVEL UP!</h2>
              <p className="text-2xl font-bold text-white mb-6">Level {currentUser.level}</p>
              <button
                onClick={() => setShowLevelUpModal(false)}
                className="px-8 py-3 bg-gradient-to-r from-yellow-500 to-orange-600 text-white font-bold rounded-lg hover:from-yellow-400 hover:to-orange-500 transition-all title-font tracking-wider"
              >
                CONTINUE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dungeon Mode Overlay */}
      {dungeonMode && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 backdrop-blur-md">
          <div className="bg-gradient-to-br from-purple-900 to-blue-900 p-1 rounded-2xl shadow-2xl shadow-purple-500/50 max-w-md w-full mx-4">
            <div className="bg-black p-8 rounded-2xl text-center">
              <div className="text-6xl mb-4">{dungeonMode.icon}</div>
              <h2 className="title-font text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400 mb-4">{dungeonMode.name}</h2>
              <div className="text-7xl font-bold text-cyan-400 mb-6 title-font">{formatTime(dungeonTimer)}</div>
              <div className="bg-gray-900 rounded-lg p-4 mb-6">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">Reward:</span>
                  <span className="text-yellow-400 font-bold">+{dungeonMode.xp} XP</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Item:</span>
                  <span className="text-purple-400 font-bold">{dungeonMode.reward}</span>
                </div>
              </div>
              <button
                onClick={cancelDungeon}
                className="w-full px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-all title-font tracking-wider"
              >
                ABANDON DUNGEON
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-black bg-opacity-60 backdrop-blur-xl border-b-2 border-blue-500 shadow-lg shadow-blue-500/20 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
            <h1 className="title-font text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-300 to-purple-500 tracking-wider">
              SYSTEM
            </h1>
          </div>
          <button
            onClick={() => setCurrentUser(null)}
            className="px-6 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 rounded-lg text-sm font-bold transition-all transform hover:scale-105 shadow-lg shadow-red-500/30 title-font tracking-wider"
          >
            LOGOUT
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <div className={`lg:w-72 ${mobileMenuOpen ? 'block' : 'hidden'} lg:block animate-slide-in`}>
          <div className="bg-black bg-opacity-60 backdrop-blur-xl rounded-2xl border-2 border-blue-500 p-6 space-y-3 shadow-xl shadow-blue-500/20 sticky top-24">
            {[
              { id: 'dashboard', icon: User, label: 'DASHBOARD' },
              { id: 'daily', icon: Target, label: 'DAILY QUESTS' },
              { id: 'weekly', icon: Trophy, label: 'WEEKLY QUESTS' },
              { id: 'dungeon', icon: Swords, label: 'DUNGEONS' },
              { id: 'inventory', icon: Gift, label: 'INVENTORY' },
              { id: 'leaderboard', icon: Users, label: 'LEADERBOARD' },
              { id: 'stats', icon: TrendingUp, label: 'STATS' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setMobileMenuOpen(false); }}
                className={`w-full flex items-center space-x-3 px-5 py-4 rounded-xl transition-all font-bold tracking-wide ${
                  activeTab === tab.id 
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/50 transform scale-105' 
                    : 'hover:bg-gray-800 hover:bg-opacity-50 text-gray-300 hover:text-white border border-transparent hover:border-blue-500'
                }`}
              >
                <tab.icon size={22} />
                <span className="text-sm">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          {activeTab === 'dashboard' && (
            <div className="space-y-6 animate-fade-in">
              {/* Profile Card */}
              <div className={`relative bg-gradient-to-br ${getRankColor(currentUser.rank)} rounded-2xl border-2 border-blue-500 shadow-2xl ${getRankGlow(currentUser.rank)} p-8 overflow-hidden`}>
                <div className="absolute top-0 right-0 text-[200px] font-black opacity-5 title-font -mt-16 -mr-8">{currentUser.rank}</div>
                <div className="relative flex items-center justify-between mb-6">
                  <div>
                    <h2 className="title-font text-4xl font-black text-white tracking-wider drop-shadow-lg">{currentUser.username}</h2>
                    <p className="text-cyan-300 text-lg font-bold tracking-wide">RANK {currentUser.rank} HUNTER</p>
                  </div>
                  <div className="text-right">
                    <div className="title-font text-7xl font-black text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.5)]">{currentUser.rank}</div>
                    <div className="text-sm text-blue-200 font-bold tracking-widest">RANK</div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm font-bold tracking-wide">
                    <span className="text-blue-200">LEVEL {currentUser.level}</span>
                    <span className="text-cyan-300">{currentUser.xp} / {currentUser.xpToNext} XP</span>
                  </div>
                  <div className="relative w-full bg-black bg-opacity-50 rounded-full h-6 overflow-hidden border border-blue-400">
                    <div
                      className="absolute inset-0 bg-gradient-to-r from-blue-500 via-cyan-400 to-purple-500 transition-all duration-500 shadow-[0_0_15px_rgba(59,130,246,0.8)]"
                      style={{ width: `${(currentUser.xp / currentUser.xpToNext) * 100}%` }}
                    ></div>
                    <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white drop-shadow-lg title-font">
                      {Math.round((currentUser.xp / currentUser.xpToNext) * 100)}%
                    </div>
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-black bg-opacity-60 backdrop-blur-xl rounded-xl border-2 border-orange-500 p-6 hover:scale-105 transition-transform shadow-lg shadow-orange-500/30">
                  <div className="flex items-center space-x-4">
                    <Flame className="text-orange-400" size={40} />
                    <div>
                      <div className="title-font text-4xl font-black text-white">{currentUser.streak}</div>
                      <div className="text-sm text-orange-300 font-bold tracking-wide">DAY STREAK</div>
                    </div>
                  </div>
                </div>
                <div className="bg-black bg-opacity-60 backdrop-blur-xl rounded-xl border-2 border-blue-500 p-6 hover:scale-105 transition-transform shadow-lg shadow-blue-500/30">
                  <div className="flex items-center space-x-4">
                    <Target className="text-blue-400" size={40} />
                    <div>
                      <div className="title-font text-4xl font-black text-white">
                        {currentUser.dailyQuests.filter(q => q.completed).length}/{currentUser.dailyQuests.length}
                      </div>
                      <div className="text-sm text-blue-300 font-bold tracking-wide">DAILY TASKS</div>
                    </div>
                  </div>
                </div>
                <div className="bg-black bg-opacity-60 backdrop-blur-xl rounded-xl border-2 border-yellow-500 p-6 hover:scale-105 transition-transform shadow-lg shadow-yellow-500/30">
                  <div className="flex items-center space-x-4">
                    <Award className="text-yellow-400" size={40} />
                    <div>
                      <div className="title-font text-4xl font-black text-white">{currentUser.level}</div>
                      <div className="text-sm text-yellow-300 font-bold tracking-wide">CURRENT LEVEL</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Next Rank Requirements */}
              <div className="bg-black bg-opacity-60 backdrop-blur-xl rounded-2xl border-2 border-purple-500 p-8 shadow-xl shadow-purple-500/20">
                <h3 className="title-font text-2xl font-black mb-6 flex items-center space-x-3 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 tracking-wider">
                  <Trophy className="text-yellow-400" size={32} />
                  <span>NEXT RANK</span>
                </h3>
                {currentUser.rank !== 'S' ? (
                  <div className="space-y-4">
                    {(() => {
                      const nextRankIndex = ranks.indexOf(currentUser.rank) + 1;
                      const nextRank = ranks[nextRankIndex];
                      const req = rankRequirements[nextRank];
                      return (
                        <>
                          <div className="flex justify-between items-center bg-gray-900 bg-opacity-50 p-4 rounded-lg">
                            <span className="font-bold text-gray-300">Level Required:</span>
                            <span className={`title-font text-2xl font-black ${currentUser.level >= req.level ? 'text-green-400' : 'text-red-400'}`}>
                              {currentUser.level} / {req.level}
                            </span>
                          </div>
                          <div className="flex justify-between items-center bg-gray-900 bg-opacity-50 p-4 rounded-lg">
                            <span className="font-bold text-gray-300">Streak Required:</span>
                            <span className={`title-font text-2xl font-black ${currentUser.streak >= req.streak ? 'text-green-400' : 'text-red-400'}`}>
                              {currentUser.streak} / {req.streak} days
                            </span>
                          </div>
                          <div className="mt-6 text-center p-6 bg-gradient-to-r from-purple-900 to-blue-900 rounded-xl border border-purple-400">
                            <div className="title-font text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 drop-shadow-[0_0_20px_rgba(168,85,247,0.8)]">
                              RANK {nextRank}
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                ) : (
                  <div className="text-center p-8 bg-gradient-to-r from-yellow-900 to-red-900 rounded-xl border border-yellow-400">
                    <div className="title-font text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-400 to-red-500 drop-shadow-[0_0_20px_rgba(234,179,8,0.8)]">
                      ⭐ MAX RANK ACHIEVED! ⭐
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'daily' && (
            <div className="bg-black bg-opacity-60 backdrop-blur-xl rounded-2xl border-2 border-blue-500 p-8 shadow-xl shadow-blue-500/20 animate-fade-in">
              <h2 className="title-font text-3xl font-black mb-8 flex items-center space-x-3 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400 tracking-wider">
                <Target className="text-blue-400" size={36} />
                <span>DAILY QUESTS</span>
              </h2>
              <div className="space-y-4">
                {currentUser.dailyQuests.map(quest => (
                  <div
                    key={quest.id}
                    onClick={() => toggleDailyQuest(quest.id)}
                    className={`flex items-center justify-between p-5 rounded-xl cursor-pointer transition-all transform hover:scale-102 ${
                      quest.completed
                        ? 'bg-gradient-to-r from-green-900 to-emerald-900 border-2 border-green-400 shadow-lg shadow-green-500/30'
                        : 'bg-gray-900 bg-opacity-50 border-2 border-gray-600 hover:border-blue-400 hover:shadow-lg hover:shadow-blue-500/20'
                    }`}
                  >
                    <div className="flex items-center space-x-4">
                      <div className="text-3xl">{quest.icon}</div>
                      {quest.completed ? (
                        <CheckCircle className="text-green-400" size={28} />
                      ) : (
                        <Circle className="text-gray-500" size={28} />
                      )}
                      <span className={`font-bold text-lg tracking-wide ${quest.completed ? 'line-through text-gray-400' : 'text-white'}`}>
                        {quest.title}
                      </span>
                    </div>
                    <div className="title-font text-cyan-400 font-black text-xl">+{quest.xp} XP</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'weekly' && (
            <div className="bg-black bg-opacity-60 backdrop-blur-xl rounded-2xl border-2 border-purple-500 p-8 shadow-xl shadow-purple-500/20 animate-fade-in">
              <h2 className="title-font text-3xl font-black mb-8 flex items-center space-x-3 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 tracking-wider">
                <Trophy className="text-yellow-400" size={36} />
                <span>WEEKLY QUESTS</span>
              </h2>
              <div className="space-y-5">
                {currentUser.weeklyQuests.map(quest => (
                  <div
                    key={quest.id}
                    className="bg-gradient-to-br from-purple-900 to-blue-900 bg-opacity-50 border-2 border-purple-400 rounded-xl p-6 shadow-lg shadow-purple-500/20 hover:scale-102 transition-transform"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center space-x-3">
                        <span className="text-3xl">{quest.icon}</span>
                        <span className="font-bold text-lg text-white tracking-wide">{quest.title}</span>
                      </div>
                      <span className="title-font text-purple-300 font-black text-xl">+{quest.xp} XP</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm font-bold">
                        <span className="text-gray-300">PROGRESS</span>
                        <span className="text-cyan-300 title-font">{quest.progress} / {quest.target}</span>
                      </div>
                      <div className="relative w-full bg-black bg-opacity-50 rounded-full h-4 overflow-hidden border border-purple-400">
                        <div
                          className="absolute inset-0 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 transition-all shadow-[0_0_15px_rgba(168,85,247,0.8)]"
                          style={{ width: `${(quest.progress / quest.target) * 100}%` }}
                        ></div>
                        <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white drop-shadow-lg">
                          {Math.round((quest.progress / quest.target) * 100)}%
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'dungeon' && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-black bg-opacity-60 backdrop-blur-xl rounded-2xl border-2 border-red-500 p-8 shadow-xl shadow-red-500/20">
                <h2 className="title-font text-3xl font-black mb-4 flex items-center space-x-3 text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-orange-400 tracking-wider">
                  <Swords className="text-red-400" size={36} />
                  <span>DUNGEON MODE</span>
                </h2>
                <p className="text-gray-300 mb-8 text-lg">Select a 30-minute challenge to complete and earn massive rewards!</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {dungeonTypes.map(dungeon => (
                    <div
                      key={dungeon.id}
                      className="bg-gradient-to-br from-gray-900 to-gray-800 border-2 border-red-500 rounded-xl p-6 hover:scale-105 transition-transform cursor-pointer shadow-lg shadow-red-500/20"
                      onClick={() => startDungeon(dungeon)}
                    >
                      <div className="text-6xl mb-4 text-center">{dungeon.icon}</div>
                      <h3 className="title-font text-xl font-black text-center mb-4 text-white tracking-wide">{dungeon.name}</h3>
                      <div className="space-y-2 bg-black bg-opacity-50 p-4 rounded-lg">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-400">Duration:</span>
                          <span className="text-cyan-400 font-bold">30 min</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-400">XP Reward:</span>
                          <span className="text-green-400 font-bold">+{dungeon.xp}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-400">Item Drop:</span>
                          <span className="text-purple-400 font-bold">{dungeon.reward}</span>
                        </div>
                      </div>
                      <button className="w-full mt-4 px-4 py-3 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white font-bold rounded-lg transition-all title-font tracking-wider">
                        START
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-black bg-opacity-60 backdrop-blur-xl rounded-xl border-2 border-yellow-500 p-6 shadow-lg shadow-yellow-500/20">
                <div className="flex items-center space-x-3">
                  <Shield className="text-yellow-400" size={32} />
                  <div>
                    <div className="title-font text-3xl font-black text-white">{currentUser.dungeonsCompleted}</div>
                    <div className="text-sm text-yellow-300 font-bold tracking-wide">DUNGEONS CLEARED</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'inventory' && (
            <div className="bg-black bg-opacity-60 backdrop-blur-xl rounded-2xl border-2 border-green-500 p-8 shadow-xl shadow-green-500/20 animate-fade-in">
              <h2 className="title-font text-3xl font-black mb-8 flex items-center space-x-3 text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-400 tracking-wider">
                <Gift className="text-green-400" size={36} />
                <span>INVENTORY</span>
              </h2>
              {currentUser.inventory.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {currentUser.inventory.map((item, index) => (
                    <div
                      key={index}
                      className="bg-gradient-to-br from-purple-900 to-blue-900 border-2 border-purple-400 rounded-xl p-6 text-center hover:scale-105 transition-transform shadow-lg shadow-purple-500/20"
                    >
                      <div className="text-5xl mb-3">💎</div>
                      <div className="title-font text-sm font-bold text-white tracking-wide">{item}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <div className="text-6xl mb-4 opacity-30">📦</div>
                  <p className="text-gray-400 text-lg">No items yet. Complete dungeons to earn rewards!</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'leaderboard' && (
            <div className="bg-black bg-opacity-60 backdrop-blur-xl rounded-2xl border-2 border-yellow-500 p-8 shadow-xl shadow-yellow-500/20 animate-fade-in">
              <h2 className="title-font text-3xl font-black mb-8 flex items-center space-x-3 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400 tracking-wider">
                <Users className="text-yellow-400" size={36} />
                <span>LEADERBOARD</span>
              </h2>
              <div className="space-y-3">
                {Object.values(users)
                  .sort((a, b) => b.level - a.level)
                  .map((user, index) => (
                    <div
                      key={user.username}
                      className={`flex items-center justify-between p-5 rounded-xl ${
                        index === 0
                          ? 'bg-gradient-to-r from-yellow-900 to-orange-900 border-2 border-yellow-400 shadow-lg shadow-yellow-500/30'
                          : index === 1
                          ? 'bg-gradient-to-r from-gray-700 to-gray-800 border-2 border-gray-400'
                          : index === 2
                          ? 'bg-gradient-to-r from-orange-900 to-red-900 border-2 border-orange-600'
                          : 'bg-gray-900 bg-opacity-50 border border-gray-700'
                      }`}
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`title-font text-3xl font-black ${
                          index === 0 ? 'text-yellow-400' : index === 1 ? 'text-gray-300' : index === 2 ? 'text-orange-400' : 'text-gray-500'
                        }`}>
                          #{index + 1}
                        </div>
                        <div>
                          <div className="font-bold text-lg text-white">{user.username}</div>
                          <div className="text-sm text-gray-400">Rank {user.rank} Hunter</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="title-font text-2xl font-black text-cyan-400">LV {user.level}</div>
                        <div className="text-sm text-gray-400">{user.streak} day streak</div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {activeTab === 'stats' && (
            <div className="bg-black bg-opacity-60 backdrop-blur-xl rounded-2xl border-2 border-cyan-500 p-8 shadow-xl shadow-cyan-500/20 animate-fade-in">
              <h2 className="title-font text-3xl font-black mb-8 flex items-center space-x-3 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 tracking-wider">
                <TrendingUp className="text-green-400" size={36} />
                <span>YOUR STATS</span>
              </h2>
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-gray-300 tracking-wide">CURRENT STATUS</h3>
                <div className="grid grid-cols-2 gap-5">
                  <div className="bg-gradient-to-br from-blue-900 to-blue-800 p-6 rounded-xl border border-blue-400 hover:scale-105 transition-transform">
                    <div className="text-blue-300 text-sm font-bold mb-2">TOTAL XP EARNED</div>
                    <div className="title-font text-4xl font-black text-blue-400">
                      {currentUser.xp + (currentUser.level - 1) * 100}
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-yellow-900 to-yellow-800 p-6 rounded-xl border border-yellow-400 hover:scale-105 transition-transform">
                    <div className="text-yellow-300 text-sm font-bold mb-2">CURRENT RANK</div>
                    <div className="title-font text-4xl font-black text-yellow-400">{currentUser.rank}</div>
                  </div>
                  <div className="bg-gradient-to-br from-orange-900 to-orange-800 p-6 rounded-xl border border-orange-400 hover:scale-105 transition-transform">
                    <div className="text-orange-300 text-sm font-bold mb-2">LONGEST STREAK</div>
                    <div className="title-font text-4xl font-black text-orange-400">{currentUser.streak} days</div>
                  </div>
                  <div className="bg-gradient-to-br from-green-900 to-green-800 p-6 rounded-xl border border-green-400 hover:scale-105 transition-transform">
                    <div className="text-green-300 text-sm font-bold mb-2">COMPLETION RATE</div>
                    <div className="title-font text-4xl font-black text-green-400">
                      {Math.round((currentUser.dailyQuests.filter(q => q.completed).length / currentUser.dailyQuests.length) * 100)}%
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SelfLevelingSystem;