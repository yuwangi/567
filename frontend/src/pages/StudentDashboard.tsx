import React, { useEffect, useState } from 'react';
import { getGroups, vote, getMyVotes } from '../api';
import toast, { Toaster } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { Star, Send, LogOut } from 'lucide-react';

function StudentDashboard() {
  const [groups, setGroups] = useState<any[]>([]);
  const [myVotes, setMyVotes] = useState<any[]>([]);
  const [votingGroupId, setVotingGroupId] = useState<number | null>(null);
  const [score, setScore] = useState<number>(90);
  const [comment, setComment] = useState('');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const g = await getGroups();
      const v = await getMyVotes();
      // Filter out own group
      const otherGroups = g.filter((group: any) => group.id !== user.groupId);
      setGroups(otherGroups);
      setMyVotes(v);
    } catch (e) {
      toast.error('加载数据失败');
    }
  };

  const handleVote = async (groupId: number) => {
    try {
      await vote(groupId, score, comment);
      toast.success('投票成功');
      setVotingGroupId(null);
      setScore(90);
      setComment('');
      loadData();
    } catch (e) {
      toast.error('投票失败');
    }
  };

  const getVoteForGroup = (groupId: number) => {
    return myVotes.find((v: any) => v.targetGroupId === groupId);
  };

  const otherGroups = groups.filter((group: any) => group.id !== user.groupId);
  const classes = Array.from(new Set(otherGroups.map((g: any) => g.className).filter(Boolean))) as string[];
  const [selectedClass, setSelectedClass] = useState<string | 'all'>('all');

  const filteredGroups = selectedClass === 'all' 
    ? otherGroups 
    : otherGroups.filter((g: any) => g.className === selectedClass);

  const votedClasses = Array.from(new Set(
    myVotes.map(v => {
      const g = groups.find(group => group.id === v.targetGroupId);
      return g?.className;
    }).filter(Boolean)
  ));

  const progress = classes.length > 0 ? (votedClasses.length / classes.length) * 100 : 0;
  const isRequirementMet = votedClasses.length >= classes.length;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <Toaster />
      <div className="max-w-6xl mx-auto">
        <header className="flex justify-between items-center mb-6 bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <span className="p-2 bg-indigo-100 text-indigo-600 rounded-lg"><Star size={20} fill="currentColor"/></span>
              学生互评大厅
            </h1>
            <p className="text-gray-500 text-sm mt-1 ml-11">欢迎, {user.username}</p>
          </div>
          <button 
            onClick={() => navigate('/')} 
            className="flex items-center gap-2 text-gray-500 hover:text-red-600 px-4 py-2 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut size={18}/> 退出
          </button>
        </header>

        {/* Requirements Progress */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8">
            <div className="flex justify-between items-end mb-2">
                <div>
                    <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-1">评分进度要求</h2>
                    <p className="text-gray-800 font-medium">每班必须至少为一个小组评分</p>
                </div>
                <div className="text-right">
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${isRequirementMet ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                        {isRequirementMet ? '已达成要求' : `已评班级: ${votedClasses.length}/${classes.length}`}
                    </span>
                </div>
            </div>
            <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                <div 
                    className={`h-full transition-all duration-500 ${isRequirementMet ? 'bg-green-500' : 'bg-indigo-600'}`}
                    style={{ width: `${progress}%` }}
                ></div>
            </div>
        </div>

        {/* Class Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
            <button 
                onClick={() => setSelectedClass('all')}
                className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${selectedClass === 'all' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-gray-600 border border-gray-100 hover:bg-gray-50'}`}
            >
                全部展示
            </button>
            {classes.map(c => (
                <button 
                    key={c}
                    onClick={() => setSelectedClass(c)}
                    className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${selectedClass === c ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-gray-600 border border-gray-100 hover:bg-gray-50'}`}
                >
                    {c}
                </button>
            ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGroups.map(group => {
            const myVote = getVoteForGroup(group.id);
            const isVoting = votingGroupId === group.id;

            return (
              <div key={group.id} className={`bg-white rounded-2xl shadow-sm border transition-all duration-300 ${myVote ? 'border-green-200 bg-green-50/30' : 'border-gray-100 hover:shadow-lg hover:-translate-y-1'}`}>
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                        <span className="text-[10px] font-bold text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-md mb-1 inline-block uppercase tracking-wider">{group.className}</span>
                        <h3 className="text-xl font-bold text-gray-800 leading-tight">{group.name}</h3>
                    </div>
                    {myVote && <span className="shrink-0 px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full ml-2">评分: {myVote.score}</span>}
                  </div>
                  <p className="text-gray-500 text-sm mb-6 min-h-[40px] italic">{group.description || '暂无项目描述...'}</p>
                  
                  {isVoting ? (
                    <div className="animate-in fade-in slide-in-from-top-2 duration-200">
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2 flex justify-between">
                          <span>评分值: <span className="text-indigo-600 font-black ml-1 text-base">{score}</span></span>
                        </label>
                        <input 
                          type="range" 
                          min="0" 
                          max="100" 
                          value={score} 
                          onChange={(e) => setScore(Number(e.target.value))}
                          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                        />
                      </div>
                      <div className="mb-4">
                        <input
                          type="text"
                          placeholder="填写您的评价心得 (可选)..."
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => setVotingGroupId(null)}
                          className="flex-1 py-2 text-sm text-gray-500 hover:bg-gray-100 rounded-lg transition-colors font-medium"
                        >
                          取消
                        </button>
                        <button 
                          onClick={() => handleVote(group.id)}
                          className="flex-1 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-md transition-all active:scale-95 flex justify-center items-center gap-2 font-bold"
                        >
                          提交评价 <Send size={14}/>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button 
                      onClick={() => {
                        setVotingGroupId(group.id);
                        if (myVote) {
                            setScore(myVote.score);
                            setComment(myVote.comment || '');
                        }
                      }}
                      className={`w-full py-3 rounded-xl font-bold transition-all ${myVote ? 'bg-white border border-green-200 text-green-600 hover:bg-green-50 shadow-sm' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-100 shadow-xl'}`}
                    >
                      {myVote ? '重新修改评分' : '进入小组评分'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        {filteredGroups.length === 0 && (
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
                <div className="inline-block p-4 rounded-full bg-gray-50 mb-4 text-gray-300">
                    <Star size={48} />
                </div>
                <h3 className="text-lg font-bold text-gray-400">该班级下暂无项目</h3>
                <p className="text-gray-400 mt-1 max-w-xs mx-auto">请切换到其他班级或查看全部展示内容</p>
            </div>
        )}
      </div>
    </div>
  );
}

export default StudentDashboard;
