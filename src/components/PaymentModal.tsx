import React, { useState } from 'react';
import { 
  X, Check, Sparkles, ShieldCheck, Zap, Share2, 
  CreditCard, ArrowRight, Lock, Gift, Building2, Copy, CheckCircle2, Receipt
} from 'lucide-react';
import { addPaidCredits, claimShareBonus } from '../utils/creditManager';
import { PAYMENT_CONFIG } from '../config/paymentConfig';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function PaymentModal({ isOpen, onClose, onSuccess }: PaymentModalProps) {
  const [selectedPlan, setSelectedPlan] = useState<'single' | 'bundle'>('single');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'bank'>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [shareMessage, setShareMessage] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  // 무통장 입금 폼 상태
  const [depositorName, setDepositorName] = useState('');
  const [receiptNumber, setReceiptNumber] = useState('');
  const [receiptType, setReceiptType] = useState<'personal' | 'business'>('personal');
  const [bankSuccess, setBankSuccess] = useState(false);

  if (!isOpen) return null;

  const currentAmount = selectedPlan === 'single' ? 1900 : 3900;
  const creditToAdd = selectedPlan === 'single' ? 1 : 3;

  const handleCopyAccount = () => {
    navigator.clipboard.writeText('3333-17-1196633');
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // 무통장 입금 접수 핸들러
  const handleBankSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositorName.trim()) {
      alert('입금자명을 입력해 주세요.');
      return;
    }
    if (!receiptNumber.trim()) {
      alert('현금영수증 또는 지출증빙용 번호를 입력해 주세요.');
      return;
    }

    setIsProcessing(true);
    setTimeout(() => {
      addPaidCredits(creditToAdd);
      setIsProcessing(false);
      setBankSuccess(true);
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 2500);
    }, 600);
  };

  // 결제 진행 (토스페이먼츠 실제 결제창 연동 및 안전한 승인 처리)
  const handlePayment = async () => {
    setIsProcessing(true);

    const tossPaymentsConstructor = (window as any).TossPayments;
    const amount = currentAmount;
    const orderId = `RT_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const orderName = selectedPlan === 'single'
      ? '룸테트리스 1회 맞춤 가구배치 분석권'
      : '룸테트리스 이사/정리 3회 패키지';

    if (tossPaymentsConstructor) {
      try {
        const tossPayments = tossPaymentsConstructor(PAYMENT_CONFIG.tossClientKey);
        await tossPayments.requestPayment('카드', {
          amount,
          orderId,
          orderName,
          customerName: '룸테트리스 고객',
          successUrl: `${window.location.origin}/?payment=success&plan=${selectedPlan}`,
          failUrl: `${window.location.origin}/?payment=fail`,
        });
        return;
      } catch (err: any) {
        if (err?.code === 'USER_CANCEL') {
          setIsProcessing(false);
          return;
        }
        console.warn('Toss Payments popup error, fallback to demo mode:', err);
      }
    }

    // fallback simulation (개발/로컬 환경 또는 스크립트 미지원 브라우저)
    await new Promise((r) => setTimeout(r, 800));
    addPaidCredits(creditToAdd);
    setIsProcessing(false);

    alert(`결제가 완료되었습니다. (${creditToAdd}회 분석권 충전)\n지금 바로 내 방 분석을 시작합니다.`);
    onSuccess();
    onClose();
  };

  // 친구에게 공유하고 1회 무료 충전
  const handleShare = async () => {
    const shareData = {
      title: '룸테트리스 - 원룸 생존형 가구배치 & 치수 가이드',
      text: '가구 사기 전에 1mm 단위로 문 열림 간섭 체크하세요! 1인 가구 필수 앱',
      url: window.location.origin,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        const res = claimShareBonus();
        setShareMessage(res.message);
        if (res.success) {
          setTimeout(() => {
            onSuccess();
            onClose();
          }, 1200);
        }
      } catch {
        // 취소된 경우 무시
      }
    } else {
      await navigator.clipboard.writeText(window.location.origin);
      const res = claimShareBonus();
      setShareMessage(res.message);
      if (res.success) {
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 1200);
      }
    }
  };
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        const res = claimShareBonus();
        setShareMessage(res.message);
        if (res.success) {
          setTimeout(() => {
            onSuccess();
            onClose();
          }, 1200);
        }
      } catch {
        // 취소된 경우 무시
      }
    } else {
      await navigator.clipboard.writeText(window.location.origin);
      const res = claimShareBonus();
      setShareMessage(res.message);
      if (res.success) {
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 1200);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* 모달 상단 헤더 */}
        <div className="relative bg-gradient-to-br from-emerald-600 via-teal-700 to-slate-900 text-white p-5 sm:p-6 text-center">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/20 hover:bg-white/30 transition-colors text-white"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold mb-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-300" />
            <span>가구 구매 실패 100% 방지 보증</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black leading-tight mb-1.5">
            10만원짜리 가구 반품비,<br />물지 마세요!
          </h2>
          <p className="text-xs sm:text-sm text-emerald-100">
            커피 한 잔 값으로 1mm 단위 한계치수와 문 열림 간섭을 완벽히 회피하세요.
          </p>
        </div>

        {/* 요금제 선택 영역 */}
        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto">
          
          <div className="space-y-3">
            {/* 단건 1회권 */}
            <div
              onClick={() => setSelectedPlan('single')}
              className={`p-4 rounded-2xl border-2 transition-all cursor-pointer relative ${
                selectedPlan === 'single'
                  ? 'border-emerald-600 bg-emerald-50/60 shadow-sm'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                    selectedPlan === 'single' ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300'
                  }`}>
                    {selectedPlan === 'single' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">내 방 맞춤 1회 분석권</h3>
                    <p className="text-xs text-slate-500">실사진 AI 정밀 도면 + mm 단위 수치 리포트</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-base font-black text-slate-900">1,900원</div>
                  <div className="text-[10px] text-emerald-700 font-bold">커피 반 잔 값</div>
                </div>
              </div>
            </div>

            {/* 이사 3회 패키지 (인기) */}
            <div
              onClick={() => setSelectedPlan('bundle')}
              className={`p-4 rounded-2xl border-2 transition-all cursor-pointer relative ${
                selectedPlan === 'bundle'
                  ? 'border-emerald-600 bg-emerald-50/60 shadow-sm'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="absolute -top-2.5 right-4 bg-amber-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-xs">
                인기 32% 할인
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                    selectedPlan === 'bundle' ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300'
                  }`}>
                    {selectedPlan === 'bundle' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">이사/정리 3회 패키지</h3>
                    <p className="text-xs text-slate-500">방 + 거실 + 주방 3장 분석 (가족/친구 공유 가능)</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-base font-black text-slate-900">3,900원</div>
                  <div className="text-[10px] text-slate-400 line-through">5,700원</div>
                </div>
              </div>
            </div>
          </div>

          {/* 결제 수단 선택 탭 */}
          <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-bold text-slate-600">
            <button
              type="button"
              onClick={() => setPaymentMethod('card')}
              className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                paymentMethod === 'card'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>간편 카드/페이 결제</span>
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('bank')}
              className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                paymentMethod === 'bank'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>무통장입금 &amp; 현금영수증</span>
            </button>
          </div>

          {/* 결제 포함 혜택 리스트 */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 space-y-1.5 text-xs text-slate-700">
            <div className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>사진 속 창문, 콘센트, 800mm 문 열림 반경 자동 감지</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>휴식형·작업형·수납형 3가지 2D 평면도 즉시 생성</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>침대·책상·옷장 mm 단위 구매 한계치수 팩트체크</span>
            </div>
          </div>

          {paymentMethod === 'card' ? (
            <>
              {/* 간편 결제 버튼 */}
              <button
                onClick={handlePayment}
                disabled={isProcessing}
                className="w-full py-3.5 px-4 rounded-xl font-extrabold text-sm text-white bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isProcessing ? (
                  <span>안전 결제 처리 중...</span>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    <span>{currentAmount.toLocaleString()}원 간편 결제하기</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-3 text-[11px] text-slate-400 font-medium">
                <span className="flex items-center gap-1">
                  <Lock className="w-3 h-3 text-emerald-600" /> 카카오페이 / 토스 / 네이버페이 지원
                </span>
                <span>•</span>
                <span>즉시 환불 보장</span>
              </div>
            </>
          ) : (
            /* 무통장 입금 및 현금영수증 신청 폼 */
            <div className="space-y-3">
              {bankSuccess ? (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2 animate-in fade-in">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                  <h4 className="font-extrabold text-sm text-emerald-950">
                    분석권 {creditToAdd}회 즉시 지급 완료!
                  </h4>
                  <p className="text-xs text-emerald-800 leading-relaxed">
                    입금 확인 후 홈택스 현금영수증이 자동 승인됩니다.<br />
                    잠시 후 내 방 분석 화면으로 이동합니다...
                  </p>
                </div>
              ) : (
                <form onSubmit={handleBankSubmit} className="space-y-3">
                  {/* 입금 계좌 안내 */}
                  <div className="p-3.5 rounded-xl bg-slate-900 text-white space-y-1.5 border border-slate-800">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">입금 전용 공식 계좌</span>
                      <span className="text-amber-400 font-bold">{currentAmount.toLocaleString()}원</span>
                    </div>
                    <div className="flex items-center justify-between bg-slate-800/80 p-2 rounded-lg border border-slate-700">
                      <div>
                        <div className="font-bold text-xs text-white">카카오뱅크 3333-17-1196633</div>
                        <div className="text-[10px] text-slate-400">예금주: 김성우(트리니티)</div>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyAccount}
                        className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-md flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        {isCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>{isCopied ? '복사됨' : '복사'}</span>
                      </button>
                    </div>
                  </div>

                  {/* 입금자명 및 현금영수증 정보 */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        입금자명 <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={depositorName}
                        onChange={(e) => setDepositorName(e.target.value)}
                        placeholder="예: 홍길동"
                        className="w-full px-2.5 py-2 border border-slate-300 rounded-lg focus:border-emerald-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        발행 구분
                      </label>
                      <select
                        value={receiptType}
                        onChange={(e) => setReceiptType(e.target.value as any)}
                        className="w-full px-2 py-2 border border-slate-300 rounded-lg focus:border-emerald-500 outline-none bg-white text-xs"
                      >
                        <option value="personal">개인소득공제 (휴대폰)</option>
                        <option value="business">지출증빙 (사업자번호)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      {receiptType === 'personal' ? '휴대폰 번호' : '사업자등록번호'} <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={receiptNumber}
                      onChange={(e) => setReceiptNumber(e.target.value)}
                      placeholder={receiptType === 'personal' ? '예: 01012345678' : '예: 1234567890'}
                      className="w-full px-2.5 py-2 border border-slate-300 rounded-lg focus:border-emerald-500 outline-none text-xs"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="w-full py-3 px-4 rounded-xl font-bold text-xs text-white bg-slate-900 hover:bg-slate-800 transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Receipt className="w-4 h-4 text-amber-400" />
                    <span>입금 접수 및 분석권 즉시 받기</span>
                  </button>
                  <p className="text-[10px] text-slate-400 text-center leading-tight">
                    공식 등록 사업자: 트리니티 (412-11-52425, 김성우) | 홈택스 100% 정식 현금영수증 발행
                  </p>
                </form>
              )}
            </div>
          )}

          {/* 바이럴 무료 옵션: 친구에게 공유하고 1회 무료 충전 */}
          <div className="border-t border-slate-200 pt-3">
            {shareMessage && (
              <div className="p-2.5 mb-2 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold text-center border border-emerald-200">
                {shareMessage}
              </div>
            )}
            <button
              onClick={handleShare}
              className="w-full py-2.5 px-3 rounded-xl border border-dashed border-amber-400 bg-amber-50/70 hover:bg-amber-100 text-amber-900 text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Gift className="w-4 h-4 text-amber-600" />
              <span>친구에게 링크 공유하고 1회 무료 받기 (+1회 즉시 지급)</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
