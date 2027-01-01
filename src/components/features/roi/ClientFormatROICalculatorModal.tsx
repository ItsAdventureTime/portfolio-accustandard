'use client';

import React, { useState } from 'react';
import { DialogFrame, StepForm } from '@/components/common/DialogFrame';
import { FactList, Field, PesoInput } from '@/components/common/Field';
import { formatPeso } from '@/lib/workflow';

interface ClientFormatROICalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  rfq: any | null;
  onSaveROI: (roi: any) => Promise<boolean>;
}

const START_VALUES = {
  machineUSD: 6500,
  exchangeRate: 65,
  lisConnectivity: 250000,
  avrCost: 3500,
  upsCost: 2590,
  demoReagents: 10000,
  dailyVolume: 20,
  testsPerKit: 200,
  pmsCost: 30000,
  troubleshootingCost: 30000,
  sponsorshipCost: 15000,
  christmasPartyCost: 20000,
  clinicalConferenceCost: 21000,
  salesCollectionCost: 147420,
  trainingCost: 5000,
  accChro905OfferPrice: 62000,
  accChem204OfferPrice: 3000,
};

type RoiInput = typeof START_VALUES;

const REPRESENTATION = 2000;
const INCENTIVE = 5000;
const LANDED_SHARE = 0.7;

/** The same formula as computeROI on the server. Change both together. */
export function calculateRoi(input: RoiInput) {
  const machinePHP = input.machineUSD * input.exchangeRate;
  const upfront =
    machinePHP * 1.3 + input.avrCost + input.upsCost + input.lisConnectivity + input.demoReagents + REPRESENTATION;
  const spareParts = machinePHP * 0.2;
  const yearlyCost =
    input.pmsCost + input.troubleshootingCost + spareParts + input.sponsorshipCost + input.christmasPartyCost +
    input.clinicalConferenceCost + INCENTIVE + input.salesCollectionCost + input.trainingCost;
  const landed = (usd: number) => (usd * input.exchangeRate) / LANDED_SHARE;
  const columnMargin = 36 * (input.accChro905OfferPrice * 0.88 - landed(150));
  const reagentMargin = 36 * (input.accChem204OfferPrice * 0.88 - landed(15));
  const grossMargin = columnMargin + reagentMargin - 12 * landed(15) - 4 * 18300 - 12 * 500;
  const netYearly = grossMargin - yearlyCost;
  const monthlyTests = input.dailyVolume * 26;
  return {
    machinePHP,
    shipping: machinePHP * 0.3,
    spareParts,
    upfront,
    yearlyCost,
    grossMargin,
    netYearly,
    monthlyTests,
    kitsPerMonth: monthlyTests / (input.testsPerKit || 1),
    years: netYearly > 0 ? upfront / netYearly : null,
  };
}

const formatYears = (years: number | null) => (years === null ? 'Never at these prices' : `${years.toFixed(2)} years`);

function RoiForm({ rfq, onClose, onSaveROI }: Omit<ClientFormatROICalculatorModalProps, 'isOpen'>) {
  const [input, setInput] = useState<RoiInput>({ ...START_VALUES, dailyVolume: Number(rfq.censusPerDay) || START_VALUES.dailyVolume });
  const result = calculateRoi(input);
  const set = (key: keyof RoiInput) => (value: number) => setInput((current) => ({ ...current, [key]: value }));

  const peso = (key: keyof RoiInput, label: string, hint?: string) => (
    <Field label={label} hint={hint}><PesoInput value={input[key]} onChange={set(key)} /></Field>
  );
  const number = (key: keyof RoiInput, label: string, hint?: string) => (
    <Field label={label} hint={hint}>
      <input type="number" min="0" step="any" className="lh-input" value={input[key] || ''} onChange={(event) => set(key)(Number(event.target.value))} />
    </Field>
  );

  return (
    <StepForm
      steps={['Investment', 'Yearly costs', 'Prices and result']}
      submitLabel="Save ROI"
      onClose={onClose}
      validate={(step) => {
        if (step === 0 && (input.machineUSD <= 0 || input.exchangeRate <= 0)) return 'Enter the machine cost and the exchange rate.';
        if (step === 1 && (input.dailyVolume <= 0 || input.testsPerKit <= 0)) return 'Enter the tests per day and the tests per kit.';
        if (step === 2 && (input.accChro905OfferPrice <= 0 || input.accChem204OfferPrice <= 0)) return 'Enter both offer prices.';
        return null;
      }}
      onSubmit={() => onSaveROI({ ...input, rfqNo: rfq.rfqNo, rfqId: rfq.id, years: result.years })}
    >
      {(step) => {
        if (step === 0) {
          return (
            <>
              <div className="grid gap-5 sm:grid-cols-2">
                {number('machineUSD', 'Machine cost in US dollars')}
                {number('exchangeRate', 'Pesos for one US dollar')}
                {peso('lisConnectivity', 'Laboratory system connection')}
                {peso('demoReagents', 'Demo reagents', `${formatPeso(REPRESENTATION)} for representation is added.`)}
                {peso('avrCost', 'Voltage regulator (AVR)')}
                {peso('upsCost', 'Backup power (UPS)')}
              </div>
              <FactList facts={[{ label: 'Machine in pesos', value: formatPeso(result.machinePHP) }, { label: 'Shipping, 30%', value: formatPeso(result.shipping) }, { label: 'Total investment', value: formatPeso(result.upfront) }]} />
            </>
          );
        }
        if (step === 1) {
          return (
            <>
              <div className="grid gap-5 sm:grid-cols-2">
                {number('dailyVolume', 'Tests per day', `From ${rfq.rfqNo}`)}
                {number('testsPerKit', 'Tests per kit', `${result.monthlyTests} tests and ${result.kitsPerMonth.toFixed(1)} kits a month`)}
                {peso('pmsCost', 'Preventive maintenance')}
                {peso('troubleshootingCost', 'Troubleshooting')}
                {peso('sponsorshipCost', 'Sponsorship and team building')}
                {peso('christmasPartyCost', 'Christmas party')}
                {peso('clinicalConferenceCost', 'Conference sponsorship')}
                {peso('salesCollectionCost', 'Sales and collection')}
                {peso('trainingCost', 'Training', `${formatPeso(INCENTIVE)} for incentives is added.`)}
              </div>
              <FactList facts={[{ label: 'Spare parts, 20% of the machine', value: formatPeso(result.spareParts) }, { label: 'Total yearly cost', value: formatPeso(result.yearlyCost) }]} />
            </>
          );
        }
        return (
          <>
            <div className="grid gap-5 sm:grid-cols-2">
              {peso('accChro905OfferPrice', 'Chromatography column price', 'ACC-CHRO-905, 36 a year')}
              {peso('accChem204OfferPrice', 'Chemistry panel kit price', 'ACC-CHEM-204, 36 a year')}
            </div>
            <FactList
              facts={[
                { label: 'Total investment', value: formatPeso(result.upfront) },
                { label: 'Yearly margin on supplies', value: formatPeso(result.grossMargin) },
                { label: 'Yearly cost', value: formatPeso(result.yearlyCost) },
                { label: 'Left each year', value: <span className={result.netYearly > 0 ? 'text-done' : 'text-problem'}>{formatPeso(result.netYearly)}</span> },
                { label: 'Investment earned back in', value: formatYears(result.years) },
              ]}
            />
            <p className="text-ink-muted">Uses the standard facility model with 12% tax on both prices.</p>
          </>
        );
      }}
    </StepForm>
  );
}

export const ClientFormatROICalculatorModal: React.FC<ClientFormatROICalculatorModalProps> = ({ isOpen, rfq, ...props }) => (
  <DialogFrame isOpen={isOpen} onClose={props.onClose} title={`Return on investment for ${rfq?.rfqNo ?? 'request'}`} intro={`How long it takes to earn back the machine placed at ${rfq?.customerName ?? 'the client'}.`} size="lg">
    {rfq && <RoiForm rfq={rfq} {...props} />}
  </DialogFrame>
);
