import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, 
  Trash2, 
  Calendar, 
  DollarSign, 
  Save, 
  RefreshCw, 
  Upload, 
  AlertCircle, 
  Check, 
  Info,
  ChevronRight
} from 'lucide-react';

// --- Storage Key ---
const STORAGE_KEY = 'moving-planner-data';

// 기본 시공 카테고리
const defaultConstructionCategories = ['입주청소', '줄눈', '탄성', '조명', '타일', '커튼', '방충망'];

// 이사날 디데이와 매칭되도록 기본 이벤트 날짜 조정 (오늘: 2026-05-27 ~ 이사: 2026-06-15)
const initialCalendarEvents = [
  { id: 'e1', date: '2026-05-29', title: '계약금 송금', type: 'admin' },
  { id: 'e2', date: '2026-06-03', title: '줄눈 실측', type: 'construction' },
  { id: 'e3', date: '2026-06-08', title: '커튼 예약', type: 'shopping' },
  { id: 'e4', date: '2026-06-12', title: '입주 청소', type: 'construction' },
];

const initialRoomNotes = [
  { room: '거실', spec: '아트월 못자국 메우기 필요', size: '4.5m x 4.2m', priority: '상' },
  { room: '부엌', spec: '식탁등 펜던트 조명으로 교체 예정', size: '3.2m x 2.8m', priority: '중' },
  { room: '안방', spec: '침대 헤드 방향 콘센트 위치 확인', size: '3.8m x 3.6m', priority: '상' },
  { room: '침실1', spec: '블라인드 새로 맞춤 제작 설치 필요', size: '3.0m x 2.9m', priority: '하' },
  { room: '침실2', spec: '옷방 시스템 행거 실측에 맞게 배치', size: '2.8m x 2.7m', priority: '상' },
  { room: '팬트리', spec: '수납 선반 간격 조절 가능 여부 확인', size: '1.8m x 1.5m', priority: '중' },
  { room: '알파룸', spec: '서재 공간용 컴퓨터 멀티탭 배선 정리', size: '2.2m x 2.0m', priority: '하' },
];

const initialFurnitureList = [
  { id: 'f1', room: '거실', category: '가구', name: '패브릭 4인 소파', brand: '잭슨카멜레온', price: 2400000, status: '확정' },
  { id: 'f2', room: '거실', category: '가전', name: '스탠드형 에어컨', brand: 'LG 오브제', price: 3200000, status: '미정' },
  { id: 'f3', room: '부엌', category: '가전', name: '식기세척기 12인용', brand: '삼성 비스포크', price: 1400000, status: '확정' },
  { id: 'f4', room: '부엌', category: '가구', name: '6인용 세라믹 식탁', brand: '한샘', price: 950000, status: '미정' },
  { id: 'f5', room: '안방', category: '가구', name: '킹사이즈 침대 프레임', brand: '시몬스', price: 1800000, status: '확정' },
  { id: 'f6', room: '안방', category: '가구', name: '암막 커튼', brand: '자체 제작', price: 350000, status: '확정' },
  { id: 'f7', room: '침실1', category: '가구', name: '모션 베드 싱글', brand: '일룸', price: 1200000, status: '미정' },
  { id: 'f8', room: '침실2', category: '가구', name: '시스템 드레스룸 행거', brand: '수플랫', price: 850000, status: '확정' },
  { id: 'f9', room: '팬트리', category: '가구', name: '철제 조립식 5단 선반', brand: '스피드랙', price: 180000, status: '확정' },
  { id: 'f10', room: '알파룸', category: '가구', name: '데스크 및 서재용 의자', brand: '시디즈', price: 420000, status: '미정' },
];

// 요청하신 새 기본 시공 카테고리에 맞춰 기본 데이터 구성
const initialConstructionList = [
  { id: 'c1', category: '입주청소', name: '전체 대청소 및 피톤치드 살균', vendor: '바른홈케어', price: 380000, scope: '실내 전체 샷시 내부창 및 싱크대 살균', status: '확정' },
  { id: 'c2', category: '줄눈', name: '욕실 2개소 + 현관 타일 줄눈 시공', vendor: '줄눈명가', price: 450000, scope: '실버 펄 줄눈 마감', status: '확정' },
  { id: 'c3', category: '탄성', name: '발코니 세라믹 탄성코트', vendor: '클린탄성', price: 650000, scope: '베란다 3개소 결로 방지 도장', status: '미정' },
  { id: 'c4', category: '조명', name: '우물천장 간접조명 및 매립등', vendor: '라이팅테크', price: 1200000, scope: '거실 우물천장 T5 LED 조명 신설', status: '확정' },
  { id: 'c5', category: '타일', name: '주방 미드웨이 타일 시공', vendor: '타일디자인', price: 550000, scope: '주방 싱크대 벽면 서브웨이 타일 덧방', status: '미정' },
  { id: 'c6', category: '커튼', name: '거실 및 안방 친환경 암막커튼', vendor: '메종데코', price: 850000, scope: '거실 형상기억 커튼 + 속커튼 포함', status: '확정' },
  { id: 'c7', category: '방충망', name: '미세 자가세척 방충망 교체', vendor: '철벽방충망', price: 380000, scope: '창문 전체 탈거 후 미세망 교체', status: '미정' },
];

export default function App() {
  const [loading, setLoading] = useState(true);

  // --- Core State Variables ---
  const [activeTab, setActiveTab] = useState('Overview');
  const [budgetGoal, setBudgetGoal] = useState(15000000);
  const [calendarEvents, setCalendarEvents] = useState(initialCalendarEvents);
  const [floorPlanUrl, setFloorPlanUrl] = useState('');
  const [roomNotes, setRoomNotes] = useState(initialRoomNotes);
  const [furnitureList, setFurnitureList] = useState(initialFurnitureList);
  const [constructionList, setConstructionList] = useState(initialConstructionList);
  const [constructionCategories, setConstructionCategories] = useState(defaultConstructionCategories);
  const [movingDate, setMovingDate] = useState('2026-06-15');

  // --- Persistence & Status Indicators ---
  const [savingStatus, setSavingStatus] = useState('Saved');
  const [lastSaved, setLastSaved] = useState('');
  const initialLoadDone = useRef(false);

  // --- Add Event State helpers ---
  const [newEvDate, setNewEvDate] = useState('2026-06-05');
  const [newEvTitle, setNewEvTitle] = useState('');
  const [newEvType, setNewEvType] = useState('admin');

  // --- Add Furniture Row helper ---
  const [newFurnRoom, setNewFurnRoom] = useState('거실');
  const [newFurnName, setNewFurnName] = useState('');
  const [newFurnBrand, setNewFurnBrand] = useState('');
  const [newFurnPrice, setNewFurnPrice] = useState('');
  const [newFurnCat, setNewFurnCat] = useState('가구');

  // --- Add Construction Row helper ---
  const [newConstCat, setNewConstCat] = useState('입주청소');
  const [newConstName, setNewConstName] = useState('');
  const [newConstVendor, setNewConstVendor] = useState('');
  const [newConstPrice, setNewConstPrice] = useState('');
  const [newConstScope, setNewConstScope] = useState('');
  const [newCategoryInput, setNewCategoryInput] = useState('');

  // 1. Load Data from localStorage on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const data = JSON.parse(raw);
          if (data.budgetGoal !== undefined) setBudgetGoal(data.budgetGoal);
          if (data.calendarEvents) setCalendarEvents(data.calendarEvents);
          if (data.floorPlanUrl !== undefined) setFloorPlanUrl(data.floorPlanUrl);
          if (data.roomNotes) setRoomNotes(data.roomNotes);
          if (data.furnitureList) setFurnitureList(data.furnitureList);
          if (data.constructionList) setConstructionList(data.constructionList);
          if (data.constructionCategories) setConstructionCategories(data.constructionCategories);
          if (data.movingDate !== undefined) setMovingDate(data.movingDate);
          if (data.updatedAt) {
            const time = new Date(data.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            setLastSaved(time);
          }
          setSavingStatus('Saved');
        }
      } catch (err) {
        console.log('No saved data found, using defaults.');
      } finally {
        setLoading(false);
        initialLoadDone.current = true;
      }
    };
    loadData();
  }, []);

  // 2. Track Unsaved Changes
  useEffect(() => {
    if (!initialLoadDone.current) return;
    setSavingStatus('UnsavedChanges');
  }, [budgetGoal, calendarEvents, floorPlanUrl, roomNotes, furnitureList, constructionList, constructionCategories, movingDate]);

  // 3. Manual Save to localStorage
  const handleSave = async () => {
    setSavingStatus('Saving');
    try {
      const payload = JSON.stringify({
        budgetGoal,
        calendarEvents,
        floorPlanUrl,
        roomNotes,
        furnitureList,
        constructionList,
        constructionCategories,
        movingDate,
        updatedAt: new Date().toISOString()
      });
      localStorage.setItem(STORAGE_KEY, payload);
      setSavingStatus('Saved');
      const now = new Date();
      setLastSaved(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    } catch (err) {
      console.error("저장 실패:", err);
      setSavingStatus('Error');
    }
  };

  // --- Calculations ---
  const totalFurnitureSpending = furnitureList
    .filter(f => f.status === '확정')
    .reduce((sum, item) => sum + (Number(item.price) || 0), 0);

  const totalConstructionSpending = constructionList
    .filter(c => c.status === '확정')
    .reduce((sum, item) => sum + (Number(item.price) || 0), 0);

  const totalConfirmedSpending = totalFurnitureSpending + totalConstructionSpending;
  const remainingBudget = budgetGoal - totalConfirmedSpending;

  // Timeline Helper Calculations
  const getTimelineBoundaries = () => {
    const today = new Date('2026-05-27'); // Context 기준 오늘 날짜 고정
    const end = new Date(movingDate);
    
    // 크로노 백업 디펜스
    if (end < today) {
      return { today, end: today, totalDays: 0 };
    }
    
    const diffTime = Math.abs(end - today);
    const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return { today, end, totalDays };
  };

  const { today: startDate, end: endDate, totalDays } = getTimelineBoundaries();

  // Sort events chronologically
  const sortedEvents = [...calendarEvents].sort((a, b) => new Date(a.date) - new Date(b.date));

  // --- Handlers ---
  const updateRoomNote = (roomName, field, value) => {
    setRoomNotes(prev => prev.map(n => n.room === roomName ? { ...n, [field]: value } : n));
  };

  // Furniture Dynamic Editors
  const handleFurnitureChange = (id, field, value) => {
    setFurnitureList(prev => prev.map(item => {
      if (item.id === id) {
        return { 
          ...item, 
          [field]: field === 'price' ? (Number(value) || 0) : value 
        };
      }
      return item;
    }));
  };

  const deleteFurnitureItem = (id) => {
    setFurnitureList(prev => prev.filter(f => f.id !== id));
  };

  const addFurnitureItem = (e) => {
    e.preventDefault();
    if (!newFurnName.trim()) return;
    const newItem = {
      id: 'furn_' + Date.now(),
      room: newFurnRoom,
      category: newFurnCat,
      name: newFurnName,
      brand: newFurnBrand || '-',
      price: Number(newFurnPrice) || 0,
      status: '미정'
    };
    setFurnitureList(prev => [...prev, newItem]);
    setNewFurnName('');
    setNewFurnBrand('');
    setNewFurnPrice('');
  };

  // Construction Dynamic Editors
  const handleConstructionChange = (id, field, value) => {
    setConstructionList(prev => prev.map(item => {
      if (item.id === id) {
        return { 
          ...item, 
          [field]: field === 'price' ? (Number(value) || 0) : value 
        };
      }
      return item;
    }));
  };

  const deleteConstructionItem = (id) => {
    setConstructionList(prev => prev.filter(c => c.id !== id));
  };

  const addConstructionItem = (e) => {
    e.preventDefault();
    if (!newConstName.trim()) return;
    const newItem = {
      id: 'const_' + Date.now(),
      category: newConstCat,
      name: newConstName,
      vendor: newConstVendor || '-',
      price: Number(newConstPrice) || 0,
      scope: newConstScope || '전체 시공',
      status: '미정'
    };
    setConstructionList(prev => [...prev, newItem]);
    setNewConstName('');
    setNewConstVendor('');
    setNewConstPrice('');
    setNewConstScope('');
  };

  // 커스텀 시공 분야 관리 기능 추가 및 삭제
  const addConstructionCategory = (e) => {
    e.preventDefault();
    const cleanInput = newCategoryInput.trim();
    if (!cleanInput) return;
    if (constructionCategories.includes(cleanInput)) return;
    setConstructionCategories(prev => [...prev, cleanInput]);
    setNewCategoryInput('');
  };

  const deleteConstructionCategory = (catToDelete) => {
    setConstructionCategories(prev => prev.filter(cat => cat !== catToDelete));
    // 선택 필드 방어
    if (newConstCat === catToDelete) {
      setNewConstCat(constructionCategories.find(cat => cat !== catToDelete) || '');
    }
  };

  // Calendar Event Actions
  const addCalendarEvent = (e) => {
    e.preventDefault();
    if (!newEvTitle.trim()) return;
    const newEvent = {
      id: 'ev_' + Date.now(),
      date: newEvDate,
      title: newEvTitle,
      type: newEvType
    };
    setCalendarEvents(prev => [...prev, newEvent]);
    setNewEvTitle('');
  };

  const deleteCalendarEvent = (id) => {
    setCalendarEvents(prev => prev.filter(ev => ev.id !== id));
  };

  const handleFloorPlanUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFloorPlanUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const formatMoney = (val) => {
    return new Intl.NumberFormat('ko-KR').format(val) + '원';
  };

  const rooms = ['거실', '부엌', '안방', '침실1', '침실2', '팬트리', '알파룸'];

  return (
    <div className="min-h-screen bg-[#F8F7F6] text-[#222020] font-sans pb-16">
      
      {/* Dynamic Saving Action Bar */}
      <div className="bg-white border-b border-[#EFECE6] px-4 py-3 sticky top-0 z-40 shadow-xs">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center space-x-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#D2A2A0] animate-pulse"></span>
            <span className="text-xs font-bold tracking-widest text-[#8A8180]">김연경</span>
          </div>

          <div className="flex items-center justify-between sm:justify-end space-x-4">
            <div className="flex items-center space-x-2 text-xs">
              {savingStatus === 'Saving' && (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#D2A2A0]" />
                  <span className="text-[#8A8180]">데이터를 저장하는 중...</span>
                </>
              )}
              {savingStatus === 'Saved' && (
                <>
                  <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
                  <span className="text-[#8A8180]">안전 보관됨 {lastSaved && `(${lastSaved})`}</span>
                </>
              )}
              {savingStatus === 'UnsavedChanges' && (
                <>
                  <div className="h-2 w-2 rounded-full bg-amber-500"></div>
                  <span className="text-amber-600 font-bold">수정 중 (저장 필요)</span>
                </>
              )}
              {savingStatus === 'Error' && (
                <>
                  <AlertCircle className="h-3.5 w-3.5 text-rose-500" />
                  <span className="text-rose-500 font-medium">네트워크 환경을 점검하세요</span>
                </>
              )}
            </div>

            <button
              onClick={handleSave}
              className={`text-xs font-bold px-4 py-2 rounded-md transition-all flex items-center space-x-1.5 ${
                savingStatus === 'UnsavedChanges' 
                  ? 'bg-[#D2A2A0] text-white hover:bg-[#c3918f] shadow-sm scale-102' 
                  : 'bg-stone-200 text-[#8A8180] cursor-not-allowed'
              }`}
            >
              <Save className="h-3.5 w-3.5" />
              <span>변경 사항 저장하기</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-6xl mx-auto px-4 mt-8">
        
        {/* Header Cover Title Board */}
        <div className="bg-white border border-[#EFECE6] rounded-xl p-6 mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">이사 준비 플래너</h1>
            <p className="text-xs text-[#8A8180] mt-1">예산 수립부터 가전/가구, 실측 인테리어 정보 관리까지 한 화면에서 관리하고 수동 저장하여 기록하세요.</p>
          </div>
          <div className="bg-[#F6EEEE] border border-[#EBE3DF] px-4 py-2.5 rounded-lg text-right min-w-[140px]">
            <span className="text-[10px] block font-semibold text-[#8A8180]">남은 가용 금액</span>
            <span className={`text-lg font-bold font-mono ${remainingBudget < 0 ? 'text-rose-500' : 'text-[#D2A2A0]'}`}>
              {formatMoney(remainingBudget)}
            </span>
          </div>
        </div>

        {/* 5 Clean Navigation Tabs */}
        <div className="flex flex-wrap gap-1 border-b border-[#EFECE6] mb-8">
          {[
            { id: 'Overview', label: '대시보드' },
            { id: 'Floorplan', label: '평면도 & 메모' },
            { id: 'Furniture', label: '가구가전' },
            { id: 'Construction', label: '시공비교표' },
            { id: 'Budget', label: '예산요약' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-xs font-semibold transition-all rounded-t-lg -mb-px border-t border-x ${
                activeTab === tab.id
                  ? 'bg-white text-[#222020] border-[#EFECE6] border-b-white font-bold'
                  : 'bg-transparent text-[#8A8180] border-transparent hover:text-[#222020]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* --- TAB CONTENT 1: Overview Dashboard --- */}
        {activeTab === 'Overview' && (
          <div className="space-y-8 animate-fadeIn">
            
            {/* Upper Financial Widget Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white border border-[#EFECE6] rounded-xl p-5 shadow-xs">
                <span className="text-[11px] font-bold tracking-wider text-[#8A8180] block mb-1">총 예산 목표</span>
                <div className="flex items-center space-x-1">
                  <span className="text-xs text-[#8A8180] font-bold">₩</span>
                  <input
                    type="number"
                    value={budgetGoal || ''}
                    onChange={(e) => setBudgetGoal(Number(e.target.value) || 0)}
                    className="w-full text-lg font-extrabold font-mono bg-transparent border-b border-transparent focus:border-[#D2A2A0] focus:ring-0 focus:outline-hidden py-0"
                    placeholder="예산 한도를 입력하세요"
                  />
                </div>
                <p className="text-[10px] text-[#8A8180] mt-2">금액 직접 타이핑 수정 및 상단 저장이 가능합니다.</p>
              </div>

              <div className="bg-white border border-[#EFECE6] rounded-xl p-5 shadow-xs">
                <span className="text-[11px] font-bold tracking-wider text-[#8A8180] block mb-1">확정 누적 지출 (가구+시공)</span>
                <span className="text-lg font-extrabold font-mono text-[#D2A2A0]">
                  {formatMoney(totalConfirmedSpending)}
                </span>
                <div className="flex justify-between text-[10px] text-[#8A8180] mt-2">
                  <span>가구 소계: {formatMoney(totalFurnitureSpending)}</span>
                  <span>시공 소계: {formatMoney(totalConstructionSpending)}</span>
                </div>
              </div>

              <div className="bg-white border border-[#EFECE6] rounded-xl p-5 shadow-xs">
                <span className="text-[11px] font-bold tracking-wider text-[#8A8180] block mb-1">이사 기준 예정일</span>
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-[#8A8180]" />
                  <input
                    type="date"
                    value={movingDate}
                    onChange={(e) => setMovingDate(e.target.value)}
                    className="text-sm font-bold font-mono bg-transparent border-0 focus:ring-0 focus:outline-hidden p-0"
                  />
                </div>
                <p className="text-[10px] text-[#8A8180] mt-2">D-Day 계산 및 아래 로드맵 타임 바의 마지노선이 됩니다.</p>
              </div>
            </div>

            {/* BAR형 이사 일정 타임라인 시각화 컴포넌트 */}
            <div className="bg-white border border-[#EFECE6] rounded-xl p-6 space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-[#F8F7F6] pb-4">
                <div>
                  <h3 className="text-sm font-bold tracking-wider text-[#222020]">이사 예정 일정 로드맵</h3>
                  <p className="text-xs text-[#8A8180] mt-1">오늘 시점부터 설정된 이사 디데이까지의 준비 흐름과 등록 이벤트 배치 현황입니다.</p>
                </div>
                <div className="text-xs text-[#8A8180] mt-2 sm:mt-0 bg-[#F8F7F6] px-3 py-1 rounded-md border border-[#EFECE6] font-mono">
                  기준: 오늘(2026-05-27) ➡️ 이사일({movingDate}) [총 {totalDays}일간의 일정]
                </div>
              </div>

              {/* 가로형 타임 바 (Bar) 시각화 컨테이너 */}
              <div className="relative pt-12 pb-32 px-4">
                {/* 메인 가로축 라인 */}
                <div className="absolute left-0 right-0 h-1.5 bg-stone-200 rounded-full top-1/2 -translate-y-1/2" />
                
                {/* 시작 지점 (오늘) */}
                <div className="absolute left-0 top-1/2 -translate-y-1/2 flex flex-col items-center">
                  <div className="h-4.5 w-4.5 rounded-full bg-[#8A8180] border-4 border-white shadow-xs" />
                  <span className="text-[10px] font-bold font-mono text-[#8A8180] mt-2">오늘 (05/27)</span>
                </div>

                {/* 이사 예정일 지점 (끝) */}
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex flex-col items-center">
                  <div className="h-5 w-5 rounded-full bg-[#D2A2A0] border-4 border-white shadow-xs animate-pulse" />
                  <span className="text-[10px] font-bold font-mono text-[#D2A2A0] mt-2">🚚 이사 당일 ({movingDate.substring(5).replace('-', '/')})</span>
                </div>

                {/* 중간 등록된 이벤트 매핑 (지점 및 말풍선 화살표 노트) */}
                {sortedEvents.map((ev, idx) => {
                  const evDate = new Date(ev.date);
                  const daysFromStart = (evDate - startDate) / (1000 * 60 * 60 * 24);
                  
                  // 범위 밖의 날짜 방어 코드
                  let percentPosition = totalDays > 0 ? (daysFromStart / totalDays) * 100 : 0;
                  if (percentPosition < 0) percentPosition = 0;
                  if (percentPosition > 100) percentPosition = 100;

                  // 아래위 교차 배치하여 노트끼리 겹치는 현상 보완
                  const isEven = idx % 2 === 0;

                  return (
                    <div 
                      key={ev.id} 
                      className="absolute top-1/2 -translate-y-1/2 group"
                      style={{ left: `${percentPosition}%` }}
                    >
                      {/* 타임라인 축 점 */}
                      <div className={`h-3 w-3 rounded-full border-2 border-white shadow-sm -ml-1.5 transition-transform group-hover:scale-130 ${
                        ev.type === 'admin' ? 'bg-[#8A8180]' :
                        ev.type === 'construction' ? 'bg-[#D2A2A0]' :
                        ev.type === 'shopping' ? 'bg-[#C6CABC]' : 'bg-rose-400'
                      }`} />

                      {/* 화살표 가이드와 일정 말풍선 노트 */}
                      <div className={`absolute left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none ${
                        isEven ? 'bottom-5' : 'top-5'
                      }`}>
                        {/* 윗방향 노트 */}
                        {isEven && (
                          <>
                            <div className="bg-white border border-[#EFECE6] rounded-md px-3 py-1.5 shadow-sm min-w-[100px] text-center">
                              <span className="block text-[8px] font-mono font-bold text-[#8A8180]">{ev.date.substring(5)}</span>
                              <span className="text-[10px] font-bold text-[#222020] block truncate">{ev.title}</span>
                            </div>
                            {/* 화살표 꼬리 */}
                            <div className="w-1.5 h-1.5 border-r border-b border-[#EFECE6] bg-white rotate-45 -mt-1" />
                          </>
                        )}

                        {/* 아랫방향 노트 */}
                        {!isEven && (
                          <>
                            {/* 화살표 머리 */}
                            <div className="w-1.5 h-1.5 border-l border-t border-[#EFECE6] bg-white rotate-45 -mb-1 z-10" />
                            <div className="bg-white border border-[#EFECE6] rounded-md px-3 py-1.5 shadow-sm min-w-[100px] text-center">
                              <span className="block text-[8px] font-mono font-bold text-[#8A8180]">{ev.date.substring(5)}</span>
                              <span className="text-[10px] font-bold text-[#222020] block truncate">{ev.title}</span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 1 & 2. 일정 리스트 및 일정 등록 란 개선 (수직 수평 롱 레이아웃 배치) */}
              <div className="space-y-6 pt-6 border-t border-[#F8F7F6]">
                
                {/* 등록된 일정 리스트 (Full Width) */}
                <div className="space-y-3">
                  <span className="text-[11px] font-bold text-[#8A8180] block">등록된 일정 리스트 ({calendarEvents.length})</span>
                  {calendarEvents.length === 0 ? (
                    <p className="text-xs text-[#8A8180] text-center py-6 bg-[#F8F7F6] rounded-xl border border-[#EFECE6]">등록된 일정이 없습니다.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-[220px] overflow-y-auto pr-1">
                      {calendarEvents.map(ev => (
                        <div key={ev.id} className="flex items-center justify-between p-2.5 bg-[#F8F7F6] border border-[#EFECE6] rounded-lg shadow-2xs hover:border-[#D2A2A0] transition-all">
                          <div className="flex items-center space-x-2 truncate">
                            <span className={`h-2 w-2 rounded-full flex-shrink-0 ${
                              ev.type === 'admin' ? 'bg-[#8A8180]' :
                              ev.type === 'construction' ? 'bg-[#D2A2A0]' :
                              ev.type === 'shopping' ? 'bg-[#C6CABC]' : 'bg-rose-400'
                            }`} />
                            <span className="text-[10px] font-mono text-[#8A8180] flex-shrink-0">{ev.date}</span>
                            <span className="text-xs font-bold text-[#222020] truncate">{ev.title}</span>
                          </div>
                          <button 
                            onClick={() => deleteCalendarEvent(ev.id)}
                            className="text-[#8A8180] hover:text-rose-500 transition-colors p-1"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 타임바 일정 추가 (가로 와이드 폼으로 아래 줄 독립 배치) */}
                <div className="bg-[#FAF9F8] border border-[#EFECE6] p-5 rounded-xl space-y-3 shadow-2xs">
                  <span className="text-[11px] font-bold text-[#222020] block">타임바 일정 추가</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 items-end">
                    <div>
                      <label className="block text-[10px] text-[#8A8180] mb-1">일정 날짜</label>
                      <input 
                        type="date" 
                        value={newEvDate}
                        onChange={(e) => setNewEvDate(e.target.value)}
                        className="w-full bg-white border border-[#EFECE6] rounded-md px-3 py-2 text-xs focus:ring-1 focus:ring-[#D2A2A0]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#8A8180] mb-1">카테고리</label>
                      <select
                        value={newEvType}
                        onChange={(e) => setNewEvType(e.target.value)}
                        className="w-full bg-white border border-[#EFECE6] rounded-md px-3 py-2 text-xs text-[#222020]"
                      >
                        <option value="admin">행정/계약 (Black)</option>
                        <option value="construction">시공 (Rose)</option>
                        <option value="shopping">가구가전 (Sage)</option>
                        <option value="moving">이사당일 (Red)</option>
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-[10px] text-[#8A8180] mb-1">일정 명칭</label>
                      <input 
                        type="text"
                        placeholder="로드가 표시될 일정 명칭을 입력해 주세요"
                        value={newEvTitle}
                        onChange={(e) => setNewEvTitle(e.target.value)}
                        className="w-full bg-white border border-[#EFECE6] rounded-md px-3 py-2 text-xs focus:ring-1 focus:ring-[#D2A2A0]"
                      />
                    </div>
                    <div>
                      <button
                        onClick={addCalendarEvent}
                        className="w-full h-9 bg-[#222020] text-white py-1.5 rounded-md text-xs font-bold hover:bg-stone-800 transition-colors flex items-center justify-center space-x-1.5"
                      >
                        <Plus className="h-4 w-4" />
                        <span>로드맵에 등록</span>
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* Sticky Manual Save Callout */}
            <div className="bg-[#F6EEEE] border border-[#EBE3DF] rounded-xl p-4 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <Info className="h-4 w-4 text-[#D2A2A0]" />
                <span className="text-xs text-[#222020] font-medium">
                  일정, 예산, 방 메모 등을 기입한 후 **상단 우측의 [변경 사항 저장하기]** 버튼을 반드시 눌러야 변경 사항이 영구히 고정됩니다.
                </span>
              </div>
            </div>
          </div>
        )}

        {/* --- TAB CONTENT 2: 평면도 & 공간별 메모 --- */}
        {activeTab === 'Floorplan' && (
          <div className="space-y-8 animate-fadeIn">
            {/* Full Width Floor Plan Image Container */}
            <div className="bg-white border border-[#EFECE6] rounded-xl p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-bold tracking-wider">실측 평면도 이미지</h3>
                <label className="text-[10px] font-semibold text-[#D2A2A0] cursor-pointer flex items-center space-x-1 bg-[#F6EEEE] hover:bg-[#ebdcd8] px-2.5 py-1.5 rounded-md transition-colors">
                  <Upload className="h-3 w-3" />
                  <span>평면도 파일 업로드</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFloorPlanUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Upload Placeholder / Actual Image Display Box */}
              <div className="w-full min-h-[320px] bg-[#F8F7F6] border-2 border-dashed border-[#EFECE6] rounded-xl flex items-center justify-center overflow-hidden">
                {floorPlanUrl ? (
                  <img
                    src={floorPlanUrl}
                    alt="실측 평면도"
                    className="max-w-full max-h-[500px] object-contain rounded-lg p-2"
                  />
                ) : (
                  <div className="text-center p-6 space-y-2">
                    <p className="text-xs text-[#8A8180]">등록된 도면 파일이 없습니다. 아파트 평면도 파일을 드래그하여 업로드하세요.</p>
                    <p className="text-[10px] text-[#8A8180] font-light">가로형 와이드 뷰로 가득 채워져 노출됩니다.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Grid of room checkouts cards */}
            <div className="bg-white border border-[#EFECE6] rounded-xl p-6">
              <h3 className="text-sm font-bold tracking-wider mb-6">공간별 체크 사항 기입</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {roomNotes.map((note) => (
                  <div key={note.room} className="bg-[#F8F7F6] border border-[#EFECE6] rounded-xl p-4 space-y-3 shadow-xs">
                    <span className="inline-block bg-[#D2A2A0] text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                      {note.room}
                    </span>

                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="block text-[10px] text-[#8A8180] mb-0.5">특이사항</span>
                        <input
                          type="text"
                          value={note.spec}
                          onChange={(e) => updateRoomNote(note.room, 'spec', e.target.value)}
                          className="w-full bg-white border border-[#EFECE6] rounded-md px-2 py-1 text-[11px] text-[#222020] focus:ring-1 focus:ring-[#D2A2A0]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="block text-[10px] text-[#8A8180] mb-0.5">치수</span>
                          <input
                            type="text"
                            value={note.size}
                            onChange={(e) => updateRoomNote(note.room, 'size', e.target.value)}
                            className="w-full bg-white border border-[#EFECE6] rounded-md px-2 py-1 text-[11px] text-[#222020] focus:ring-1 focus:ring-[#D2A2A0]"
                          />
                        </div>
                        <div>
                          <span className="block text-[10px] text-[#8A8180] mb-0.5">우선순위</span>
                          <select
                            value={note.priority}
                            onChange={(e) => updateRoomNote(note.room, 'priority', e.target.value)}
                            className="w-full bg-white border border-[#EFECE6] rounded-md px-2 py-1 text-[11px] text-[#222020] focus:ring-1 focus:ring-[#D2A2A0]"
                          >
                            <option value="상">상</option>
                            <option value="중">중</option>
                            <option value="하">하</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* --- TAB CONTENT 3: 가구 & 가전 구입 목록 --- */}
        {activeTab === 'Furniture' && (
          <div className="space-y-8 animate-fadeIn">
            
            {/* Quick Purchase Add Form */}
            <div className="bg-white border border-[#EFECE6] rounded-xl p-6">
              <h3 className="text-sm font-bold tracking-wider mb-4">가구·가전 품목 새로 기록하기</h3>
              <form onSubmit={addFurnitureItem} className="grid grid-cols-1 sm:grid-cols-5 gap-2 items-end">
                <div>
                  <label className="block text-[10px] text-[#8A8180] mb-1">공간 선택</label>
                  <select
                    value={newFurnRoom}
                    onChange={(e) => setNewFurnRoom(e.target.value)}
                    className="w-full bg-[#F8F7F6] border border-[#EFECE6] rounded-md px-2 py-2 text-xs"
                  >
                    {rooms.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-[#8A8180] mb-1">카테고리</label>
                  <select
                    value={newFurnCat}
                    onChange={(e) => setNewFurnCat(e.target.value)}
                    className="w-full bg-[#F8F7F6] border border-[#EFECE6] rounded-md px-2 py-2 text-xs"
                  >
                    <option value="가구">가구</option>
                    <option value="가전">가전</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-[#8A8180] mb-1">품목명</label>
                  <input
                    type="text"
                    placeholder="소파, 세탁기 등"
                    value={newFurnName}
                    onChange={(e) => setNewFurnName(e.target.value)}
                    className="w-full bg-white border border-[#EFECE6] rounded-md px-2 py-1.5 text-xs focus:ring-1 focus:ring-[#D2A2A0]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-[#8A8180] mb-1">브랜드 및 제품정보</label>
                  <input
                    type="text"
                    placeholder="예: 삼성, 한샘"
                    value={newFurnBrand}
                    onChange={(e) => setNewFurnBrand(e.target.value)}
                    className="w-full bg-white border border-[#EFECE6] rounded-md px-2 py-1.5 text-xs focus:ring-1 focus:ring-[#D2A2A0]"
                  />
                </div>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="block text-[10px] text-[#8A8180] mb-1">예상 금액 (원)</label>
                    <input
                      type="number"
                      placeholder="숫자만 입력"
                      value={newFurnPrice}
                      onChange={(e) => setNewFurnPrice(e.target.value)}
                      className="w-full bg-white border border-[#EFECE6] rounded-md px-2 py-1.5 text-xs font-mono focus:ring-1 focus:ring-[#D2A2A0]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-[#222020] hover:bg-[#333131] text-white text-xs px-4 rounded-md transition-colors font-bold"
                  >
                    추가
                  </button>
                </div>
              </form>
            </div>

            {/* List Grouped by Space */}
            <div className="bg-white border border-[#EFECE6] rounded-xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F8F7F6] text-[10px] font-bold text-[#8A8180] border-b border-[#EFECE6]">
                      <th className="py-3 px-4">품목명 (실시간 수정 가능)</th>
                      <th className="py-3 px-4">브랜드</th>
                      <th className="py-3 px-4">분류</th>
                      <th className="py-3 px-4 text-right">예상금액</th>
                      <th className="py-3 px-4 text-center">확정 상태 (클릭 변경)</th>
                      <th className="py-3 px-4 w-10 text-center"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE6] text-xs">
                    {rooms.map((roomName) => {
                      const roomItems = furnitureList.filter(f => f.room === roomName);
                      const subTotal = roomItems
                        .filter(f => f.status === '확정')
                        .reduce((sum, item) => sum + (Number(item.price) || 0), 0);
                      
                      if (roomItems.length === 0) return null;

                      return (
                        <React.Fragment key={roomName}>
                          {/* Colored room divider row header */}
                          <tr className="bg-[#F6EEEE] font-bold text-[11px] text-[#D2A2A0]">
                            <td colSpan="6" className="py-2.5 px-4 font-bold tracking-wide">
                              📌 {roomName} 영역
                            </td>
                          </tr>

                          {roomItems.map((item) => (
                            <tr key={item.id} className="group hover:bg-[#FDFDFD]">
                              <td className="py-2 px-4">
                                <input
                                  type="text"
                                  value={item.name}
                                  onChange={(e) => handleFurnitureChange(item.id, 'name', e.target.value)}
                                  className="w-full bg-transparent border-0 p-0 text-xs font-semibold focus:ring-0 focus:outline-hidden"
                                />
                              </td>
                              <td className="py-2 px-4">
                                <input
                                  type="text"
                                  value={item.brand}
                                  onChange={(e) => handleFurnitureChange(item.id, 'brand', e.target.value)}
                                  className="w-full bg-transparent border-0 p-0 text-xs focus:ring-0 focus:outline-hidden text-[#8A8180]"
                                />
                              </td>
                              <td className="py-2 px-4">
                                <span className={`px-2 py-0.5 rounded-sm text-[10px] font-bold ${
                                  item.category === '가전' ? 'bg-[#F6EEEE] text-[#D2A2A0]' : 'bg-[#EFECE6] text-[#8A8180]'
                                }`}>
                                  {item.category}
                                </span>
                              </td>
                              <td className="py-2 px-4 text-right">
                                <input
                                  type="number"
                                  value={item.price || ''}
                                  onChange={(e) => handleFurnitureChange(item.id, 'price', e.target.value)}
                                  className="w-24 bg-transparent border-0 p-0 text-right text-xs font-mono font-bold focus:ring-0 focus:outline-hidden"
                                />
                              </td>
                              <td className="py-2 px-4 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleFurnitureChange(item.id, 'status', item.status === '확정' ? '미정' : '확정')}
                                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full transition-all ${
                                    item.status === '확정'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                                  }`}
                                >
                                  {item.status}
                                </button>
                              </td>
                              <td className="py-2 px-4 text-center">
                                <button
                                  type="button"
                                  onClick={() => deleteFurnitureItem(item.id)}
                                  className="opacity-0 group-hover:opacity-100 text-[#8A8180] hover:text-rose-500 transition-opacity"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </td>
                            </tr>
                          ))}

                          {/* Subtotal row */}
                          <tr className="bg-[#FAF9F8] border-b border-[#EFECE6] text-[11px] font-bold">
                            <td colSpan="3" className="py-2 px-4 text-[#8A8180] text-right">
                              {roomName} 확정 소계 :
                            </td>
                            <td colSpan="1" className="py-2 px-4 text-right font-mono text-[#D2A2A0]">
                              {formatMoney(subTotal)}
                            </td>
                            <td colSpan="2" className="text-right text-[10px] text-[#8A8180] font-normal px-4">
                              (확정 소계)
                            </td>
                          </tr>
                        </React.Fragment>
                      );
                    })}

                    {/* Grand Total Row */}
                    <tr className="bg-[#222020] text-white text-xs font-bold border-t border-[#EFECE6]">
                      <td colSpan="3" className="py-4 px-4 text-right text-xs">
                        가구/가전 확정 총 합계액 :
                      </td>
                      <td colSpan="1" className="py-4 px-4 text-right text-sm font-mono text-[#D2A2A0]">
                        {formatMoney(totalFurnitureSpending)}
                      </td>
                      <td colSpan="2" className="text-right px-4 text-[10px] font-normal text-gray-300">
                        *확정인 항목의 금액만 누적 합산합니다.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* --- TAB CONTENT 4: 시공 품목 비교표 --- */}
        {activeTab === 'Construction' && (
          <div className="space-y-8 animate-fadeIn">
            
            {/* 3. 시공 분야 추가/삭제 커스텀 관리 보드 추가 */}
            <div className="bg-white border border-[#EFECE6] rounded-xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#F8F7F6] pb-3">
                <div>
                  <h3 className="text-sm font-bold tracking-wider text-[#222020]">시공 분야 관리</h3>
                  <p className="text-xs text-[#8A8180] mt-1">플래너 전반에 사용될 나만의 시공 종류 리스트를 편집해보세요.</p>
                </div>
              </div>

              {/* 카테고리 태그 및 삭제 */}
              <div className="flex flex-wrap gap-2">
                {constructionCategories.map(cat => (
                  <span 
                    key={cat} 
                    className="inline-flex items-center space-x-1.5 bg-[#FAF9F8] border border-[#EFECE6] pl-3 pr-1.5 py-1.5 rounded-full text-xs font-semibold text-[#8A8180] shadow-2xs hover:border-[#D2A2A0]"
                  >
                    <span>{cat}</span>
                    <button
                      type="button"
                      onClick={() => deleteConstructionCategory(cat)}
                      className="text-[#8A8180] hover:text-rose-500 font-bold ml-1 hover:bg-stone-200 h-5 w-5 rounded-full flex items-center justify-center transition-colors text-sm"
                      title="이 시공분야 삭제"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>

              {/* 시공 카테고리 추가 서브 폼 */}
              <form onSubmit={addConstructionCategory} className="flex gap-2 items-center max-w-md bg-[#F8F7F6] p-2.5 rounded-lg border border-[#EFECE6]">
                <input
                  type="text"
                  placeholder="예: 나노코팅, 벽걸이TV 등"
                  value={newCategoryInput}
                  onChange={(e) => setNewCategoryInput(e.target.value)}
                  className="flex-1 bg-white border border-[#EFECE6] rounded-md px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#D2A2A0] focus:outline-hidden"
                />
                <button
                  type="submit"
                  className="bg-[#222020] text-white hover:bg-stone-800 text-xs px-4 py-1.5 rounded-md font-bold transition-colors"
                >
                  시공 분야 추가
                </button>
              </form>
            </div>

            {/* Quick Construction Vendor Add Form */}
            <div className="bg-white border border-[#EFECE6] rounded-xl p-6">
              <h3 className="text-sm font-bold tracking-wider mb-4">새 인테리어 시공 및 견적 기록</h3>
              <form onSubmit={addConstructionItem} className="grid grid-cols-1 sm:grid-cols-5 gap-2 items-end">
                <div>
                  <label className="block text-[10px] text-[#8A8180] mb-1">시공 분야</label>
                  <select
                    value={newConstCat}
                    onChange={(e) => setNewConstCat(e.target.value)}
                    className="w-full bg-[#F8F7F6] border border-[#EFECE6] rounded-md px-2 py-2 text-xs"
                  >
                    {constructionCategories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-[#8A8180] mb-1">시공 상세 내용</label>
                  <input
                    type="text"
                    placeholder="예: 미세먼지 차단 차단율 99%"
                    value={newConstName}
                    onChange={(e) => setNewConstName(e.target.value)}
                    className="w-full bg-white border border-[#EFECE6] rounded-md px-2 py-1.5 text-xs focus:ring-1 focus:ring-[#D2A2A0]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-[#8A8180] mb-1">업체명</label>
                  <input
                    type="text"
                    placeholder="예: 바른시공"
                    value={newConstVendor}
                    onChange={(e) => setNewConstVendor(e.target.value)}
                    className="w-full bg-white border border-[#EFECE6] rounded-md px-2 py-1.5 text-xs focus:ring-1 focus:ring-[#D2A2A0]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-[#8A8180] mb-1">시공 범위 / 비고</label>
                  <input
                    type="text"
                    placeholder="예: 발코니 전체 및 세탁실"
                    value={newConstScope}
                    onChange={(e) => setNewConstScope(e.target.value)}
                    className="w-full bg-white border border-[#EFECE6] rounded-md px-2 py-1.5 text-xs focus:ring-1 focus:ring-[#D2A2A0]"
                  />
                </div>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="block text-[10px] text-[#8A8180] mb-1">견적액 (원)</label>
                    <input
                      type="number"
                      placeholder="숫자 입력"
                      value={newConstPrice}
                      onChange={(e) => setNewConstPrice(e.target.value)}
                      className="w-full bg-white border border-[#EFECE6] rounded-md px-2 py-1.5 text-xs font-mono focus:ring-1 focus:ring-[#D2A2A0]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-[#222020] hover:bg-[#333131] text-white text-xs px-4 py-2 rounded-md transition-colors font-bold"
                  >
                    추가
                  </button>
                </div>
              </form>
            </div>

            {/* Construction Categories Group Table */}
            <div className="bg-white border border-[#EFECE6] rounded-xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F8F7F6] text-[10px] font-bold text-[#8A8180] border-b border-[#EFECE6]">
                      <th className="py-3 px-4">시공 항목명 (실시간 수정 가능)</th>
                      <th className="py-3 px-4">견적 업체명</th>
                      <th className="py-3 px-4 text-right">견적액</th>
                      <th className="py-3 px-4">포함 범위 및 약정 조건</th>
                      <th className="py-3 px-4 text-center">확정 여부</th>
                      <th className="py-3 px-4 w-10 text-center"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE6] text-xs">
                    {constructionCategories.map((catName) => {
                      const catItems = constructionList.filter(c => c.category === catName);
                      if (catItems.length === 0) return null;

                      return (
                        <React.Fragment key={catName}>
                          {/* Section Header Row */}
                          <tr className="bg-[#F6EEEE] text-[#D2A2A0] font-bold text-[11px]">
                            <td colSpan="6" className="py-2.5 px-4">
                              🛠️ {catName} 시공 영역
                            </td>
                          </tr>

                          {catItems.map((item) => (
                            <tr key={item.id} className="group hover:bg-[#FDFDFD]">
                              <td className="py-2 px-4">
                                <input
                                  type="text"
                                  value={item.name}
                                  onChange={(e) => handleConstructionChange(item.id, 'name', e.target.value)}
                                  className="w-full bg-transparent border-0 p-0 text-xs font-semibold focus:ring-0 focus:outline-hidden"
                                />
                              </td>
                              <td className="py-2 px-4">
                                <input
                                  type="text"
                                  value={item.vendor}
                                  onChange={(e) => handleConstructionChange(item.id, 'vendor', e.target.value)}
                                  className="w-full bg-transparent border-0 p-0 text-xs text-[#8A8180] focus:ring-0 focus:outline-hidden"
                                />
                              </td>
                              <td className="py-2 px-4 text-right">
                                <input
                                  type="number"
                                  value={item.price || ''}
                                  onChange={(e) => handleConstructionChange(item.id, 'price', e.target.value)}
                                  className="w-24 bg-transparent border-0 p-0 text-right text-xs font-mono font-bold focus:ring-0 focus:outline-hidden"
                                />
                              </td>
                              <td className="py-2 px-4">
                                <input
                                  type="text"
                                  value={item.scope}
                                  onChange={(e) => handleConstructionChange(item.id, 'scope', e.target.value)}
                                  className="w-full bg-transparent border-0 p-0 text-xs text-[#8A8180] focus:ring-0 focus:outline-hidden"
                                />
                              </td>
                              <td className="py-2 px-4 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleConstructionChange(item.id, 'status', item.status === '확정' ? '미정' : '확정')}
                                  className={`text-[10px] font-bold px-3 py-1 rounded-full transition-all ${
                                    item.status === '확정'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                                  }`}
                                >
                                  {item.status}
                                </button>
                              </td>
                              <td className="py-2 px-4 text-center">
                                <button
                                  type="button"
                                  onClick={() => deleteConstructionItem(item.id)}
                                  className="opacity-0 group-hover:opacity-100 text-[#8A8180] hover:text-rose-500 transition-opacity"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </React.Fragment>
                      );
                    })}

                    {/* Total Row */}
                    <tr className="bg-[#222020] text-white text-xs font-bold border-t border-[#EFECE6]">
                      <td colSpan="2" className="py-4 px-4 text-right">
                        시공 확정 계약 총 합계액 :
                      </td>
                      <td colSpan="1" className="py-4 px-4 text-right font-mono text-sm text-[#D2A2A0]">
                        {formatMoney(totalConstructionSpending)}
                      </td>
                      <td colSpan="3" className="text-right px-4 text-[10px] font-normal text-gray-300">
                        *체크박스가 '확정' 처리된 시공비 총합입니다.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* --- TAB CONTENT 5: 총 예산 요약 --- */}
        {activeTab === 'Budget' && (
          <div className="space-y-8 animate-fadeIn">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Section A: Confirmed Furniture List */}
              <div className="bg-white border border-[#EFECE6] rounded-xl p-6 space-y-4 shadow-xs">
                <div className="flex justify-between items-center border-b border-[#F8F7F6] pb-3">
                  <span className="text-xs font-bold text-[#D2A2A0] uppercase tracking-wider">가구·가전 확정 목록</span>
                  <span className="text-xs font-bold font-mono text-[#222020]">{formatMoney(totalFurnitureSpending)}</span>
                </div>

                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {furnitureList.filter(f => f.status === '확정').length === 0 ? (
                    <p className="text-xs text-[#8A8180] text-center py-6 font-light">확정 처리한 가구/가전 내역이 없습니다.</p>
                  ) : (
                    furnitureList.filter(f => f.status === '확정').map(item => (
                      <div key={item.id} className="flex justify-between text-xs py-1.5 border-b border-[#F8F7F6]">
                        <span className="font-semibold text-[#222020]">{item.name} <span className="text-[10px] text-[#8A8180] font-normal">({item.room})</span></span>
                        <span className="font-mono text-[#8A8180]">{formatMoney(item.price)}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Section B: Confirmed Construction List */}
              <div className="bg-white border border-[#EFECE6] rounded-xl p-6 space-y-4 shadow-xs">
                <div className="flex justify-between items-center border-b border-[#F8F7F6] pb-3">
                  <span className="text-xs font-bold text-[#D2A2A0] uppercase tracking-wider">시공 확정 목록</span>
                  <span className="text-xs font-bold font-mono text-[#222020]">{formatMoney(totalConstructionSpending)}</span>
                </div>

                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {constructionList.filter(c => c.status === '확정').length === 0 ? (
                    <p className="text-xs text-[#8A8180] text-center py-6 font-light">확정 처리한 인테리어 시공 견적이 없습니다.</p>
                  ) : (
                    constructionList.filter(c => c.status === '확정').map(item => (
                      <div key={item.id} className="flex justify-between text-xs py-1.5 border-b border-[#F8F7F6]">
                        <span className="font-semibold text-[#222020]">{item.name} <span className="text-[10px] text-[#8A8180] font-normal">({item.vendor})</span></span>
                        <span className="font-mono text-[#8A8180]">{formatMoney(item.price)}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

            {/* Financial Visual Goal Progress Bar */}
            <div className="bg-white border border-[#EFECE6] rounded-xl p-6 space-y-6">
              <h3 className="text-sm font-bold tracking-wider">목표 예산 대비 확정 지출 현황</h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                <div className="bg-[#F8F7F6] p-4 rounded-lg">
                  <span className="text-[10px] text-[#8A8180] font-bold block mb-1">설정한 총 예산</span>
                  <span className="text-base font-extrabold font-mono text-[#222020]">{formatMoney(budgetGoal)}</span>
                </div>
                <div className="bg-[#F8F7F6] p-4 rounded-lg">
                  <span className="text-[10px] text-[#8A8180] font-bold block mb-1">확정 누적 지출액</span>
                  <span className="text-base font-extrabold font-mono text-[#D2A2A0]">{formatMoney(totalConfirmedSpending)}</span>
                </div>
                <div className="bg-[#F8F7F6] p-4 rounded-lg">
                  <span className="text-[10px] text-[#8A8180] font-bold block mb-1">남은 가용 금액</span>
                  <span className={`text-base font-extrabold font-mono ${remainingBudget < 0 ? 'text-rose-500' : 'text-emerald-600'}`}>
                    {formatMoney(remainingBudget)}
                  </span>
                </div>
              </div>

              {/* Progress Bar Visual */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-semibold text-[#8A8180]">
                  <span>목표 달성률 / 소모 비율</span>
                  <span>{budgetGoal > 0 ? Math.round((totalConfirmedSpending / budgetGoal) * 100) : 0}%</span>
                </div>
                <div className="w-full h-3 bg-[#F8F7F6] rounded-full border border-[#EFECE6] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      totalConfirmedSpending > budgetGoal ? 'bg-rose-400' : 'bg-[#D2A2A0]'
                    }`}
                    style={{ width: `${Math.min(100, budgetGoal > 0 ? (totalConfirmedSpending / budgetGoal) * 100 : 0)}%` }}
                  />
                </div>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* Aesthetic Minimalist Footer */}
      <footer className="max-w-6xl mx-auto px-4 mt-20 text-center text-[10px] text-[#8A8180] leading-relaxed">
        <p>© 2026 YG. </p>
        
      </footer>
    </div>
  );
}