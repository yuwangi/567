import React, { useEffect, useState } from 'react';
import { getStats, createGroup, updateGroup, deleteGroup, getGroups } from '../api';
import toast, { Toaster } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit2, Trash2, Star } from 'lucide-react';

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'stats' | 'projects'>('stats');
  const [stats, setStats] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<any>(null);
  const [formData, setFormData] = useState({ name: '', description: '', className: '' });
  
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<number | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    if (activeTab === 'stats') loadStats();
    else loadProjects();
  }, [activeTab]);

  const loadStats = async () => {
    try {
      const data = await getStats();
      setStats(data);
    } catch (e) {
      toast.error('加载统计失败');
    }
  };

  const loadProjects = async () => {
    try {
      const data = await getGroups();
      setProjects(data);
    } catch (e) {
      toast.error('加载项目失败');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProject) {
        await updateGroup(editingProject.id, formData.name, formData.description, formData.className);
        toast.success('更新成功');
      } else {
        await createGroup(formData.name, formData.description, formData.className);
        toast.success('创建成功');
      }
      setIsModalOpen(false);
      setEditingProject(null);
      setFormData({ name: '', description: '', className: '' });
      loadProjects();
    } catch (e) {
      toast.error('操作失败');
    }
  };

  const handleDeleteClick = (id: number) => {
    setProjectToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!projectToDelete) return;
    try {
      await deleteGroup(projectToDelete);
      toast.success('删除成功');
      loadProjects();
    } catch (e) {
      toast.error('删除失败');
    } finally {
      setIsDeleteModalOpen(false);
      setProjectToDelete(null);
    }
  };

  const openModal = (project?: any) => {
    if (project) {
      setEditingProject(project);
      setFormData({ name: project.name, description: project.description, className: project.className || '' });
    } else {
      setEditingProject(null);
      setFormData({ name: '', description: '', className: '' });
    }
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <Toaster />
      <div className="max-w-6xl mx-auto">
        <header className="flex justify-between items-center mb-8 bg-white p-4 rounded-xl shadow-sm">
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <span className="w-2 h-8 bg-indigo-600 rounded-full"></span>
            管理控制台
          </h1>
          <div className="flex items-center gap-4">
            <div className="flex bg-gray-100 p-1 rounded-lg">
              <button 
                onClick={() => setActiveTab('stats')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'stats' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                互评统计
              </button>
              <button 
                onClick={() => setActiveTab('projects')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'projects' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                项目管理
              </button>
            </div>
            <button onClick={() => navigate('/')} className="text-gray-500 hover:text-red-600 text-sm font-medium px-4">退出登录</button>
          </div>
        </header>

        {activeTab === 'stats' ? (
           <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
             <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/30">
               <div>
                  <h2 className="text-lg font-bold text-gray-800">评分数据分析报告</h2>
                  <p className="text-sm text-gray-500">自动计算各小组平均分及班级内排名</p>
               </div>
               <div className="flex gap-2">
                  <span className="px-3 py-1 bg-indigo-100 text-indigo-700 text-xs font-bold rounded-lg flex items-center gap-1">
                    <Star size={12} fill="currentColor"/> 实时计算
                  </span>
               </div>
             </div>
             
             <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                {Array.from(new Set(stats.map(s => s.className).filter(Boolean))).map(className => {
                    const classGroups = stats.filter(s => s.className === className);
                    const bestGroup = classGroups.length > 0 ? classGroups[0] : null; // Already sorted
                    if (!bestGroup) return null;
                    return (
                        <div key={className} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:border-indigo-200 transition-colors group">
                            <div className="flex justify-between items-start mb-2">
                              <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{className} 冠军</h3>
                              <span className="p-1 bg-yellow-100 text-yellow-600 rounded-md"><Star size={10} fill="currentColor"/></span>
                            </div>
                            <div className="text-base font-bold text-gray-900 mb-2 truncate group-hover:text-indigo-600 transition-colors">{bestGroup.name}</div>
                            <div className="flex justify-between items-end">
                                <div className="text-2xl font-black text-indigo-600 leading-none">{bestGroup.avg}</div>
                                <span className="text-[10px] text-gray-400 font-medium">({bestGroup.voteCount} 票)</span>
                            </div>
                        </div>
                    )
                })}
             </div>

             <div className="px-6 py-4 bg-gray-50/50 border-t border-b border-gray-100">
               <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest">全校项目综合排名表</h2>
             </div>
             <div className="overflow-x-auto">
               <table className="min-w-full divide-y divide-gray-200">
                 <thead className="bg-gray-50/80">
                   <tr>
                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">名次</th>
                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">所属班级</th>
                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">项目/小组名称</th>
                     <th className="px-6 py-4 text-center text-xs font-bold text-gray-400 uppercase tracking-wider">有效票数</th>
                     <th className="px-6 py-4 text-right text-xs font-bold text-gray-400 uppercase tracking-wider">最终平均分</th>
                   </tr>
                 </thead>
                 <tbody className="bg-white divide-y divide-gray-100">
                   {stats.map((item, index) => (
                     <tr key={item.id} className={`hover:bg-indigo-50/30 transition-colors ${index < 3 ? 'bg-indigo-50/10' : ''}`}>
                       <td className="px-6 py-4 whitespace-nowrap">
                         <div className={`flex items-center justify-center w-7 h-7 rounded-lg font-black text-xs ${
                           index === 0 ? 'bg-indigo-600 text-white' :
                           index === 1 ? 'bg-indigo-400 text-white' :
                           index === 2 ? 'bg-indigo-300 text-white' : 'text-gray-400 border border-gray-100'
                         }`}>
                           {index + 1}
                         </div>
                       </td>
                       <td className="px-6 py-4 whitespace-nowrap">
                         <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">{item.className || '未分配'}</span>
                       </td>
                       <td className="px-6 py-4 whitespace-nowrap">
                         <div className="text-sm font-bold text-gray-800">{item.name}</div>
                       </td>
                       <td className="px-6 py-4 whitespace-nowrap text-center">
                         <span className="text-xs font-medium text-gray-500">{item.voteCount}</span>
                       </td>
                       <td className="px-6 py-4 whitespace-nowrap text-right">
                         <span className="text-lg font-black text-indigo-600 tabular-nums">{item.avg}</span>
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
             {stats.length === 0 && (
               <div className="p-20 text-center">
                 <div className="text-gray-200 mb-2"><Star size={40} className="mx-auto" /></div>
                 <p className="text-gray-400 font-medium">暂无统计数据，请等待投票开始</p>
               </div>
             )}
           </div>
        ) : (
          <div>
            <div className="flex justify-end mb-6">
              <button 
                onClick={() => openModal()}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg shadow-md hover:bg-indigo-700 transition-all hover:scale-105"
              >
                <Plus size={18} /> 新建项目
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map(project => (
                <div key={project.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow group">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                        <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md mb-2 inline-block">
                            {project.className || '未分类'}
                        </span>
                        <h3 className="text-lg font-bold text-gray-800">{project.name}</h3>
                    </div>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openModal(project)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full"><Edit2 size={16}/></button>
                      <button onClick={() => handleDeleteClick(project.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-full"><Trash2 size={16}/></button>
                    </div>
                  </div>
                  <p className="text-gray-500 text-sm leading-relaxed">{project.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md animate-in fade-in zoom-in duration-200">
              <h2 className="text-xl font-bold mb-6">{editingProject ? '编辑项目' : '新建项目'}</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">项目名称</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">所属班级</label>
                  <input
                    type="text"
                    value={formData.className}
                    onChange={e => setFormData({...formData, className: e.target.value})}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    placeholder="例如: 三年二班"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">项目描述</label>
                  <textarea
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none h-24"
                  />
                </div>
                <div className="flex gap-3 justify-end mt-6">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">取消</button>
                  <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-md">保存</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {isDeleteModalOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-sm animate-in fade-in zoom-in duration-200">
              <div className="text-center">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                  <Trash2 className="h-6 w-6 text-red-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">确认删除项目？</h3>
                <p className="text-sm text-gray-500 mb-6">
                  删除后，所有相关的投票数据都将被永久移除。此操作无法撤销。
                </p>
                <div className="flex gap-3 justify-center">
                  <button 
                    onClick={() => setIsDeleteModalOpen(false)} 
                    className="flex-1 px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium"
                  >
                    取消
                  </button>
                  <button 
                    onClick={confirmDelete} 
                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 shadow-md font-medium"
                  >
                    确认删除
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
