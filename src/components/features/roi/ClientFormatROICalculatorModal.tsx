'use client';

import React, { useState, useMemo } from 'react';
import { X, Save, ShieldCheck, FileSpreadsheet, CheckCircle2, TrendingUp, Clock, DollarSign } from 'lucide-react';
import { AccessibleModal } from '@/components/common/AccessibleModal';

interface ClientFormatROICalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  rfqData?: any;
  onSaveROI?: (roiData: any) => void | Promise<boolean | void>;
}

export const ClientFormatROICalculatorModal: React.FC<ClientFormatROICalculatorModalProps> = ({
  isOpen,
  onClose,
  rfqData,
  onSaveROI,
}) => {
  // Section 1 Inputs: Machine & Equipment
  const [machineUSD, setMachineUSD] = useState(6500);
  const [exchangeRate, setExchangeRate] = useState(65);
  const [shippingPct] = useState(0.30); // 30%
  const [lisConnectivity, setLisConnectivity] = useState(250000);
  const [avrCost, setAvrCost] = useState(3500);
  const [upsCost, setUpsCost] = useState(2590);
  const [demoReagents, setDemoReagents] = useState(10000);
  const [representation] = useState(2000);

  // Section 2 Inputs: Operating Assumptions
  const [dailyVolume, setDailyVolume] = useState(20);
  const [testsPerKit, setTestsPerKit] = useState(200);

  // Section 3 Inputs: Post-Installation Costs
  const [pmsCost, setPmsCost] = useState(30000);
  const [troubleshootingCost, setTroubleshootingCost] = useState(30000);
  const [sponsorshipCost, setSponsorshipCost] = useState(15000);
  const [christmasPartyCost, setChristmasPartyCost] = useState(20000);
  const [clinicalConferenceCost, setClinicalConferenceCost] = useState(21000);
  const [incentiveCost] = useState(5000);
  const [salesCollectionCost, setSalesCollectionCost] = useState(147420);
  const [trainingCost, setTrainingCost] = useState(5000);

  // Section 4 Inputs: Per-SKU Pricing
  const [accChro905OfferPrice, setAccChro905OfferPrice] = useState(62000);
  const [accChem204OfferPrice, setAccChem204OfferPrice] = useState(3000);
  const [isSaving, setIsSaving] = useState(false);

  // Calculations
  const calc = useMemo(() => {
    const machinePHP = machineUSD * exchangeRate;
    const shippingFee = machinePHP * shippingPct;
    const totalMachineCost = machinePHP + shippingFee;

    const accessoriesTotal = avrCost + upsCost + lisConnectivity;
    const preInstallationTotal = demoReagents + representation;
    const totalUpfrontInvestment = totalMachineCost + accessoriesTotal + preInstallationTotal;

    const monthlyVolume = dailyVolume * 26;
    const kitsPerMonth = monthlyVolume / (testsPerKit || 1);

    const sparePartsCost = machinePHP * 0.20;
    const totalPostInstallation =
      pmsCost +
      troubleshootingCost +
      sparePartsCost +
      sponsorshipCost +
      christmasPartyCost +
      clinicalConferenceCost +
      incentiveCost +
      salesCollectionCost +
      trainingCost;

    const landedCostCoeff = 0.70;

    const accChro905Landed = (150 * exchangeRate) / landedCostCoeff;
    const accChro905Tax = accChro905OfferPrice * 0.12;
    const accChro905Net = accChro905OfferPrice - accChro905Tax;
    const accChro905UnitMargin = accChro905Net - accChro905Landed;
    const accChro905AnnualQty = 36;
    const accChro905TotalMargin = accChro905AnnualQty * accChro905UnitMargin;

    const accChem204Landed = (15 * exchangeRate) / landedCostCoeff;
    const accChem204Tax = accChem204OfferPrice * 0.12;
    const accChem204Net = accChem204OfferPrice - accChem204Tax;
    const accChem204UnitMargin = accChem204Net - accChem204Landed;
    const accChem204AnnualQty = 36;
    const accChem204TotalMargin = accChem204AnnualQty * accChem204UnitMargin;

    const calLanded = (15 * exchangeRate) / landedCostCoeff;
    const calUnitMargin = -calLanded;
    const calAnnualQty = 12;
    const calTotalMargin = calAnnualQty * calUnitMargin;

    const colLanded = 18300;
    const colUnitMargin = -colLanded;
    const colAnnualQty = 4;
    const colTotalMargin = colAnnualQty * colUnitMargin;

    const cupsLanded = 500;
    const cupsUnitMargin = -cupsLanded;
    const cupsAnnualQty = 12;
    const cupsTotalMargin = cupsAnnualQty * cupsUnitMargin;

    const totalReagentMargin = accChro905TotalMargin + accChem204TotalMargin + calTotalMargin + colTotalMargin + cupsTotalMargin;
    const netAnnualContribution = totalReagentMargin - totalPostInstallation;
    const roiInYears = totalUpfrontInvestment / (netAnnualContribution || 1);

    return {
      machinePHP,
      shippingFee,
      totalMachineCost,
      accessoriesTotal,
      preInstallationTotal,
      totalUpfrontInvestment,
      monthlyVolume,
      kitsPerMonth,
      sparePartsCost,
      totalPostInstallation,
      accChro905Landed,
      accChro905Tax,
      accChro905Net,
      accChro905UnitMargin,
      accChro905TotalMargin,
      accChem204Landed,
      accChem204TotalMargin,
      totalReagentMargin,
      netAnnualContribution,
      roiInYears,
    };
  }, [
    machineUSD,
    exchangeRate,
    shippingPct,
    lisConnectivity,
    avrCost,
    upsCost,
    demoReagents,
    representation,
    dailyVolume,
    testsPerKit,
    pmsCost,
    troubleshootingCost,
    sponsorshipCost,
    christmasPartyCost,
    clinicalConferenceCost,
    incentiveCost,
    salesCollectionCost,
    trainingCost,
    accChro905OfferPrice,
    accChem204OfferPrice,
  ]);

  if (!isOpen) return null;

  const handleSave = async () => {
    if (onSaveROI) {
      setIsSaving(true);
      try {
        const committed = await onSaveROI({
          rfqNo: rfqData?.rfqNo,
          rfqId: rfqData?.id,
          roiNo: `ROI-2026-${Math.floor(1000 + Math.random() * 9000)}`,
          machineUSD,
          exchangeRate,
          lisConnectivity,
          avrCost,
          upsCost,
          demoReagents,
          dailyVolume,
          testsPerKit,
          pmsCost,
          troubleshootingCost,
          sponsorshipCost,
          christmasPartyCost,
          clinicalConferenceCost,
          salesCollectionCost,
          trainingCost,
          accChro905OfferPrice,
          accChem204OfferPrice,
          upfrontInvestment: calc.totalUpfrontInvestment,
          postInstallationExpense: calc.totalPostInstallation,
          grossReagentMargin: calc.totalReagentMargin,
          netAnnualContribution: calc.netAnnualContribution,
          roiYears: calc.roiInYears,
          accChro905PriceOffer: accChro905OfferPrice,
          accChem204PriceOffer: accChem204OfferPrice,
          status: 'ROI_COMPLETED',
        });
        if (committed === false) return;
      } finally {
        setIsSaving(false);
      }
    }
    onClose();
  };

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      title="Client-Format ROI Calculator"
      description="Review the linked RFQ assumptions and preview the ROI calculation."
      size="xl"
      contentClassName="text-ink"
    >
      <div className="modal-panel text-ink">
        {/* Header Block */}
        <div className="p-6 border-b border-rule flex items-start justify-between gap-4 shrink-0 bg-paper">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-ledger text-paper rounded-sm shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-bold text-ink tracking-tight">
                  Client-Format ROI Calculator
                </h2>
                <span className="px-2.5 py-0.5 rounded-sm text-[11px] font-bold bg-ledger-soft text-ledger-deep border border-ledger-rule/80">
                  v1.0 Confirmed Formula Engine
                </span>
              </div>
              <p className="text-xs text-ink-3 font-medium mt-0.5">
                Linked RFQ: <strong className="text-ink">{rfqData?.rfqNo || 'RFQ-2026-0115'}</strong> &bull; Client: <strong className="text-ink">{rfqData?.customerName || 'St. Claire General Hospital'}</strong>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close ROI Modal"
            className="p-2 text-ink-3 hover:text-ink-2 hover:bg-paper-3 rounded-sm transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm bg-paper">
          {/* Top Summary Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
            <div className="bg-paper-2/80 p-4 rounded-sm border border-rule/80 space-y-1">
              <span className="text-xs font-semibold text-ink-3 block">Total Upfront Investment</span>
              <span className="font-bold text-ink text-lg">
                ₱{calc.totalUpfrontInvestment.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="bg-oxblood-soft/60 p-4 rounded-sm border border-oxblood-rule/80 space-y-1">
              <span className="text-xs font-semibold text-oxblood-deep block">Post-Installation Expense</span>
              <span className="font-bold text-oxblood-deep text-lg">
                ₱{calc.totalPostInstallation.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="bg-ledger-soft/60 p-4 rounded-sm border border-ledger-rule/80 space-y-1">
              <span className="text-xs font-semibold text-ledger-deep block">Net Annual Contribution</span>
              <span className="font-bold text-ledger-deep text-lg">
                ₱{calc.netAnnualContribution.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="bg-ledger-soft/90 p-4 rounded-sm border border-ledger-rule/80 space-y-1">
              <span className="text-xs font-semibold text-ledger-deep block flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-ledger-deep" />
                Payback Period (ROI)
              </span>
              <span className="font-bold text-ledger-deep text-xl">
                {calc.roiInYears.toFixed(2)} Years <span className="text-xs font-medium text-ledger-deep">({(calc.roiInYears * 12).toFixed(1)} mos)</span>
              </span>
            </div>
          </div>

          {/* SECTION 1: Equipment & Installation Costs */}
          <div className="bg-paper rounded-sm border border-rule/80 p-5 space-y-4">
            <h3 className="font-bold text-sm text-ink tracking-tight flex items-center gap-2 border-b border-rule pb-3">
              <span className="w-5 h-5 bg-ledger-soft text-ledger-deep rounded-md flex items-center justify-center text-xs font-bold">1</span>
              Equipment &amp; Installation Expenses (Upfront Investment)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
              <div>
                <label htmlFor="clientformatroicalculatormodal-field-1" className="block text-xs font-semibold text-ink-2 mb-1.5">Machine Cost (USD)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3 font-semibold text-xs">$</span>
                  <input id="clientformatroicalculatormodal-field-1"
                    type="number"
                    value={machineUSD}
                    onChange={(e) => setMachineUSD(Number(e.target.value))}
                    className="w-full bg-paper-2/80 border border-rule rounded-sm pl-7 pr-3 py-1.5 font-semibold text-ink text-sm focus:ring-2 focus:ring-ledger/20 focus:border-ledger focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="clientformatroicalculatormodal-field-2" className="block text-xs font-semibold text-ink-2 mb-1.5">FX Exchange Rate (PHP/USD)</label>
                <input id="clientformatroicalculatormodal-field-2"
                  type="number"
                  value={exchangeRate}
                  onChange={(e) => setExchangeRate(Number(e.target.value))}
                  className="w-full bg-paper-2/80 border border-rule rounded-sm px-3 py-1.5 font-semibold text-ink text-sm focus:ring-2 focus:ring-ledger/20 focus:border-ledger focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="clientformatroicalculatormodal-field-3" className="block text-xs font-semibold text-ink-2 mb-1.5">Machine PHP Cost (Locked)</label>
                <input id="clientformatroicalculatormodal-field-3"
                  type="text"
                  readOnly
                  value={`₱${calc.machinePHP.toLocaleString()}`}
                  className="w-full bg-paper-3 border border-rule rounded-sm px-3 py-1.5 font-semibold text-ink-2 text-sm cursor-not-allowed"
                />
              </div>
              <div>
                <label htmlFor="clientformatroicalculatormodal-field-4" className="block text-xs font-semibold text-ink-2 mb-1.5">Shipping Fee (30% Locked)</label>
                <input id="clientformatroicalculatormodal-field-4"
                  type="text"
                  readOnly
                  value={`₱${calc.shippingFee.toLocaleString()}`}
                  className="w-full bg-paper-3 border border-rule rounded-sm px-3 py-1.5 font-semibold text-ink-2 text-sm cursor-not-allowed"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5 pt-1">
              <div>
                <label htmlFor="clientformatroicalculatormodal-field-5" className="block text-xs font-semibold text-ink-2 mb-1.5">LIS Connectivity (PHP)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3 font-semibold text-xs">₱</span>
                  <input id="clientformatroicalculatormodal-field-5"
                    type="number"
                    value={lisConnectivity}
                    onChange={(e) => setLisConnectivity(Number(e.target.value))}
                    className="w-full bg-paper-2/80 border border-rule rounded-sm pl-7 pr-3 py-1.5 font-semibold text-ink text-sm focus:ring-2 focus:ring-ledger/20 focus:border-ledger focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="clientformatroicalculatormodal-field-6" className="block text-xs font-semibold text-ink-2 mb-1.5">AVR &amp; UPS Cost (PHP)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3 font-semibold text-xs">₱</span>
                  <input id="clientformatroicalculatormodal-field-6"
                    type="number"
                    value={avrCost + upsCost}
                    onChange={(e) => {
                      setAvrCost(Number(e.target.value) / 2);
                      setUpsCost(Number(e.target.value) / 2);
                    }}
                    className="w-full bg-paper-2/80 border border-rule rounded-sm pl-7 pr-3 py-1.5 font-semibold text-ink text-sm focus:ring-2 focus:ring-ledger/20 focus:border-ledger focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="clientformatroicalculatormodal-field-7" className="block text-xs font-semibold text-ink-2 mb-1.5">Demo Reagents &amp; Rep (PHP)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3 font-semibold text-xs">₱</span>
                  <input id="clientformatroicalculatormodal-field-7"
                    type="number"
                    value={demoReagents + representation}
                    onChange={(e) => setDemoReagents(Number(e.target.value))}
                    className="w-full bg-paper-2/80 border border-rule rounded-sm pl-7 pr-3 py-1.5 font-semibold text-ink text-sm focus:ring-2 focus:ring-ledger/20 focus:border-ledger focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="clientformatroicalculatormodal-field-8" className="block text-xs font-semibold text-ink-2 mb-1.5">Subtotal Equipment (I15)</label>
                <input id="clientformatroicalculatormodal-field-8"
                  type="text"
                  readOnly
                  value={`₱${calc.totalUpfrontInvestment.toLocaleString()}`}
                  className="w-full bg-ledger-soft border border-ledger-rule rounded-sm px-3 py-1.5 font-bold text-ledger-deep text-sm cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {/* SECTION 2: Operating Assumptions */}
          <div className="bg-paper rounded-sm border border-rule/80 p-5 space-y-4">
            <h3 className="font-bold text-sm text-ink tracking-tight flex items-center gap-2 border-b border-rule pb-3">
              <span className="w-5 h-5 bg-ledger-soft text-ledger-deep rounded-md flex items-center justify-center text-xs font-bold">2</span>
              Operating &amp; Census Assumptions
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
              <div>
                <label htmlFor="clientformatroicalculatormodal-field-9" className="block text-xs font-semibold text-ink-2 mb-1.5">Daily Test Census</label>
                <input id="clientformatroicalculatormodal-field-9"
                  type="number"
                  value={dailyVolume}
                  onChange={(e) => setDailyVolume(Number(e.target.value))}
                  className="w-full bg-paper-2/80 border border-rule rounded-sm px-3 py-1.5 font-semibold text-ink text-sm focus:ring-2 focus:ring-ledger/20 focus:border-ledger focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="clientformatroicalculatormodal-field-10" className="block text-xs font-semibold text-ink-2 mb-1.5">Monthly Volume (Daily &times; 26)</label>
                <input id="clientformatroicalculatormodal-field-10"
                  type="text"
                  readOnly
                  value={calc.monthlyVolume}
                  className="w-full bg-paper-3 border border-rule rounded-sm px-3 py-1.5 font-semibold text-ink-2 text-sm cursor-not-allowed"
                />
              </div>
              <div>
                <label htmlFor="clientformatroicalculatormodal-field-11" className="block text-xs font-semibold text-ink-2 mb-1.5">Tests Per Kit</label>
                <input id="clientformatroicalculatormodal-field-11"
                  type="number"
                  value={testsPerKit}
                  onChange={(e) => setTestsPerKit(Number(e.target.value))}
                  className="w-full bg-paper-2/80 border border-rule rounded-sm px-3 py-1.5 font-semibold text-ink text-sm focus:ring-2 focus:ring-ledger/20 focus:border-ledger focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="clientformatroicalculatormodal-field-12" className="block text-xs font-semibold text-ink-2 mb-1.5">Required Kits / Month</label>
                <input id="clientformatroicalculatormodal-field-12"
                  type="text"
                  readOnly
                  value={calc.kitsPerMonth.toFixed(2)}
                  className="w-full bg-ledger-soft border border-ledger-rule rounded-sm px-3 py-1.5 font-bold text-ledger-deep text-sm cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {/* SECTION 3: Post-Installation / Account Costs */}
          <div className="bg-paper rounded-sm border border-rule/80 p-5 space-y-4">
            <h3 className="font-bold text-sm text-ink tracking-tight flex items-center gap-2 border-b border-rule pb-3">
              <span className="w-5 h-5 bg-ledger-soft text-ledger-deep rounded-md flex items-center justify-center text-xs font-bold">3</span>
              Post-Installation / Account Expenses (Annual)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 text-xs">
              <div>
                <label htmlFor="clientformatroicalculatormodal-field-13" className="block font-semibold text-ink-3 mb-1">PMS Service</label>
                <input id="clientformatroicalculatormodal-field-13"
                  type="number"
                  value={pmsCost}
                  onChange={(e) => setPmsCost(Number(e.target.value))}
                  className="w-full bg-paper-2/80 border border-rule rounded-sm px-3 py-1.5 font-semibold text-ink text-sm focus:ring-2 focus:ring-ledger/20 focus:border-ledger focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="clientformatroicalculatormodal-field-14" className="block font-semibold text-ink-3 mb-1">Troubleshooting</label>
                <input id="clientformatroicalculatormodal-field-14"
                  type="number"
                  value={troubleshootingCost}
                  onChange={(e) => setTroubleshootingCost(Number(e.target.value))}
                  className="w-full bg-paper-2/80 border border-rule rounded-sm px-3 py-1.5 font-semibold text-ink text-sm focus:ring-2 focus:ring-ledger/20 focus:border-ledger focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="clientformatroicalculatormodal-field-15" className="block font-semibold text-ink-3 mb-1">Spare Parts (20% Machine)</label>
                <input id="clientformatroicalculatormodal-field-15"
                  type="text"
                  readOnly
                  value={`₱${calc.sparePartsCost.toLocaleString()}`}
                  className="w-full bg-paper-3 border border-rule rounded-sm px-3 py-1.5 font-semibold text-ink-2 text-sm cursor-not-allowed"
                />
              </div>
              <div>
                <label htmlFor="clientformatroicalculatormodal-field-16" className="block font-semibold text-ink-3 mb-1">Sponsorship &amp; Team Building</label>
                <input id="clientformatroicalculatormodal-field-16"
                  type="number"
                  value={sponsorshipCost}
                  onChange={(e) => setSponsorshipCost(Number(e.target.value))}
                  className="w-full bg-paper-2/80 border border-rule rounded-sm px-3 py-1.5 font-semibold text-ink text-sm focus:ring-2 focus:ring-ledger/20 focus:border-ledger focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="clientformatroicalculatormodal-field-17" className="block font-semibold text-ink-3 mb-1">Christmas Party</label>
                <input id="clientformatroicalculatormodal-field-17"
                  type="number"
                  value={christmasPartyCost}
                  onChange={(e) => setChristmasPartyCost(Number(e.target.value))}
                  className="w-full bg-paper-2/80 border border-rule rounded-sm px-3 py-1.5 font-semibold text-ink text-sm focus:ring-2 focus:ring-ledger/20 focus:border-ledger focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="clientformatroicalculatormodal-field-18" className="block font-semibold text-ink-3 mb-1">Clinical Conference Sponsorship</label>
                <input id="clientformatroicalculatormodal-field-18"
                  type="number"
                  value={clinicalConferenceCost}
                  onChange={(e) => setClinicalConferenceCost(Number(e.target.value))}
                  className="w-full bg-paper-2/80 border border-rule rounded-sm px-3 py-1.5 font-semibold text-ink text-sm focus:ring-2 focus:ring-ledger/20 focus:border-ledger focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="clientformatroicalculatormodal-field-19" className="block font-semibold text-ink-3 mb-1">Sales &amp; Collection</label>
                <input id="clientformatroicalculatormodal-field-19"
                  type="number"
                  value={salesCollectionCost}
                  onChange={(e) => setSalesCollectionCost(Number(e.target.value))}
                  className="w-full bg-paper-2/80 border border-rule rounded-sm px-3 py-1.5 font-semibold text-ink text-sm focus:ring-2 focus:ring-ledger/20 focus:border-ledger focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="clientformatroicalculatormodal-field-20" className="block font-semibold text-ink-3 mb-1">Training &amp; Incentive</label>
                <input id="clientformatroicalculatormodal-field-20"
                  type="number"
                  value={trainingCost}
                  onChange={(e) => setTrainingCost(Number(e.target.value))}
                  className="w-full bg-paper-2/80 border border-rule rounded-sm px-3 py-1.5 font-semibold text-ink text-sm focus:ring-2 focus:ring-ledger/20 focus:border-ledger focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* SECTION 4: Per-SKU Economics */}
          <div className="bg-paper rounded-sm border border-rule/80 p-5 space-y-4">
            <h3 className="font-bold text-sm text-ink tracking-tight flex items-center gap-2 border-b border-rule pb-3">
              <span className="w-5 h-5 bg-ledger-soft text-ledger-deep rounded-md flex items-center justify-center text-xs font-bold">4</span>
              Per-SKU Economics &amp; Landed Cost Margin Matrix
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse font-medium">
                <thead className="bg-paper-2 text-ink-2 font-bold border-b border-rule uppercase text-[11px]">
                  <tr>
                    <th className="p-3">SKU Description</th>
                    <th className="p-3 text-right">NDP (USD)</th>
                    <th className="p-3 text-right">Landed Cost (PHP)</th>
                    <th className="p-3 text-right">Price Offer (PHP)</th>
                    <th className="p-3 text-right">Net Offer (Ex-Tax)</th>
                    <th className="p-3 text-right">Unit Margin</th>
                    <th className="p-3 text-right">Annual Qty</th>
                    <th className="p-3 text-right">Total Annual Margin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  <tr>
                    <td className="p-3 font-bold text-ink">ACC-CHRO-905 HbA1c Ion-Exchange Chromatography Column</td>
                    <td className="p-3 text-right font-semibold">$150.00</td>
                    <td className="p-3 text-right font-semibold text-ink-3">₱{calc.accChro905Landed.toFixed(2)}</td>
                    <td className="p-3 text-right">
                      <input
                        type="number"
                        value={accChro905OfferPrice}
                        onChange={(e) => setAccChro905OfferPrice(Number(e.target.value))}
                        className="w-24 bg-paper-2/80 border border-rule rounded-sm px-2 py-1 font-semibold text-right text-ink text-xs focus:ring-2 focus:ring-ledger/20 focus:border-ledger focus:outline-none"
                      />
                    </td>
                    <td className="p-3 text-right font-semibold">₱{calc.accChro905Net.toFixed(2)}</td>
                    <td className="p-3 text-right font-bold text-ledger-deep">₱{calc.accChro905UnitMargin.toFixed(2)}</td>
                    <td className="p-3 text-right font-semibold">36</td>
                    <td className="p-3 text-right font-bold text-ledger-deep">₱{calc.accChro905TotalMargin.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-ink">ACC-CHEM-204 Clinical Chemistry Metabolic Panel Kit</td>
                    <td className="p-3 text-right font-semibold">$15.00</td>
                    <td className="p-3 text-right font-semibold text-ink-3">₱{calc.accChem204Landed.toFixed(2)}</td>
                    <td className="p-3 text-right">
                      <input
                        type="number"
                        value={accChem204OfferPrice}
                        onChange={(e) => setAccChem204OfferPrice(Number(e.target.value))}
                        className="w-24 bg-paper-2/80 border border-rule rounded-sm px-2 py-1 font-semibold text-right text-ink text-xs focus:ring-2 focus:ring-ledger/20 focus:border-ledger focus:outline-none"
                      />
                    </td>
                    <td className="p-3 text-right font-semibold">₱{(accChem204OfferPrice - accChem204OfferPrice * 0.12).toFixed(2)}</td>
                    <td className="p-3 text-right font-bold text-ledger-deep">₱{(accChem204OfferPrice * 0.88 - calc.accChem204Landed).toFixed(2)}</td>
                    <td className="p-3 text-right font-semibold">36</td>
                    <td className="p-3 text-right font-bold text-ledger-deep">₱{calc.accChem204TotalMargin.toFixed(2)}</td>
                  </tr>
                  <tr className="bg-paper-2/50 text-ink-3">
                    <td className="p-3 font-semibold">Calibrator (Included)</td>
                    <td className="p-3 text-right">$15.00</td>
                    <td className="p-3 text-right">₱1,392.86</td>
                    <td className="p-3 text-right">₱0.00</td>
                    <td className="p-3 text-right">₱0.00</td>
                    <td className="p-3 text-right font-medium text-oxblood-deep">-₱1,392.86</td>
                    <td className="p-3 text-right">12</td>
                    <td className="p-3 text-right font-semibold text-oxblood-deep">-₱16,714.29</td>
                  </tr>
                  <tr className="bg-paper-2/50 text-ink-3">
                    <td className="p-3 font-semibold">Column Assembly</td>
                    <td className="p-3 text-right">$300.00</td>
                    <td className="p-3 text-right">₱18,300.00</td>
                    <td className="p-3 text-right">₱0.00</td>
                    <td className="p-3 text-right">₱0.00</td>
                    <td className="p-3 text-right font-medium text-oxblood-deep">-₱18,300.00</td>
                    <td className="p-3 text-right">4</td>
                    <td className="p-3 text-right font-semibold text-oxblood-deep">-₱73,200.00</td>
                  </tr>
                  <tr className="bg-ledger-soft/60 border-t-2 border-rule font-bold text-ink">
                    <td colSpan={7} className="p-3 text-right uppercase tracking-wider text-xs">Gross Annual Reagent Margin:</td>
                    <td className="p-3 text-right text-sm text-ledger-deep font-bold">₱{calc.totalReagentMargin.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 bg-paper-2 border-t border-rule flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs font-medium text-ink-3">
            <CheckCircle2 className="w-4 h-4 text-ledger-deep" />
            <span>Formulas locked to the standard facility ROI model</span>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-paper border border-rule hover:bg-paper-3 text-ink-2 font-semibold rounded-sm transition text-xs sm:text-sm cursor-pointer flex-1 sm:flex-initial"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="px-5 py-2 bg-ledger hover:bg-ledger text-paper font-bold rounded-sm transition text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer flex-1 sm:flex-initial disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Saving ROI…' : 'Link ROI to Sales Quote'}</span>
            </button>
          </div>
        </div>
      </div>
    </AccessibleModal>
  );
};
