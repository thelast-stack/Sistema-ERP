/**
 * Motor de Conversão de Unidades de Medida (UOM) — WMS Inteligente NEXXUS
 *
 * Regras de negócio:
 * - Todo o stock é contabilizado e reconciliado na unidade base do SKU (ex: FOLHA, LITRO, UN, METRO).
 * - Quantidades de inventário e conversões UOM padronizam 4 casas decimais (1e-4), pesos 3 casas (kg),
 *   volumes 5 casas (m³) e valores monetários 2 casas decimais (Kz).
 * - Conversões respeitam estritamente o flag `allowsFractional` (verificação fraccionária activa).
 */

export interface UomDefinition {
  uomCode: string;
  uomName: string;
  factorToBase: number;
  allowsFractional: boolean;
}

export interface UomConversionResult {
  inputQty: number;
  fromUom: string;
  toUom: string;
  outputQty: number;
  baseQty: number;
  baseUom: string;
  factorApplied: number;
}

export const WMS_QTY_EPSILON = 1e-4;
const QTY_PRECISION_FACTOR = 10_000;
const WEIGHT_PRECISION_FACTOR = 1_000;
const VOLUME_PRECISION_FACTOR = 100_000;
const AMOUNT_PRECISION_FACTOR = 100;
const RATIO_PRECISION_FACTOR = 1_000_000;

export function roundWmsQty(value: number): number {
  if (!Number.isFinite(value)) {
    throw new Error('Quantidade inválida para cálculo de stock/UOM.');
  }
  return Math.round((value + Number.EPSILON) * QTY_PRECISION_FACTOR) / QTY_PRECISION_FACTOR;
}

export function roundWmsWeight(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * WEIGHT_PRECISION_FACTOR) / WEIGHT_PRECISION_FACTOR;
}

export function roundWmsVolume(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * VOLUME_PRECISION_FACTOR) / VOLUME_PRECISION_FACTOR;
}

export function roundWmsAmount(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * AMOUNT_PRECISION_FACTOR) / AMOUNT_PRECISION_FACTOR;
}

export function roundUomQty(value: number): number {
  return roundWmsQty(value);
}

function normalizeCode(code: string): string {
  return String(code || '').trim().toUpperCase();
}

function isEffectivelyInteger(value: number): boolean {
  return Math.abs(value - Math.round(value)) < WMS_QTY_EPSILON;
}

function findUom(uomCode: string, baseUom: string, uoms: UomDefinition[]): UomDefinition {
  const target = normalizeCode(uomCode);
  const normalizedBase = normalizeCode(baseUom);

  if (!target) {
    throw new Error('Código da unidade de medida (UOM) é obrigatório.');
  }

  const found = uoms.find((u) => normalizeCode(u.uomCode) === target);
  if (found) {
    if (!Number.isFinite(found.factorToBase) || found.factorToBase <= 0) {
      throw new Error(`Factor de conversão inválido (${found.factorToBase}) para a unidade ${found.uomCode}.`);
    }
    return found;
  }

  if (target === normalizedBase) {
    return {
      uomCode: normalizedBase,
      uomName: normalizedBase,
      factorToBase: 1,
      allowsFractional: false,
    };
  }

  throw new Error(`Unidade de medida "${target}" não está configurada para este artigo (base: ${normalizedBase}).`);
}

/**
 * Converte uma quantidade numa UOM específica para a unidade base do artigo.
 */
export function toBaseUnit(
  qty: number,
  fromUomCode: string,
  baseUom: string,
  uoms: UomDefinition[]
): { baseQty: number; factorToBase: number; uom: UomDefinition } {
  if (!Number.isFinite(qty) || qty < 0) {
    throw new Error('A quantidade a converter deve ser um número válido e não negativo.');
  }

  const uom = findUom(fromUomCode, baseUom, uoms);
  if (!uom.allowsFractional && !isEffectivelyInteger(qty)) {
    throw new Error(
      `A unidade "${uom.uomName}" (${uom.uomCode}) não admite quantidades fraccionárias (recebido: ${qty}).`
    );
  }

  const baseQty = roundUomQty(qty * uom.factorToBase);
  return { baseQty, factorToBase: uom.factorToBase, uom };
}

/**
 * Converte uma quantidade na unidade base para uma UOM alvo.
 */
export function fromBaseUnit(
  qtyBase: number,
  toUomCode: string,
  baseUom: string,
  uoms: UomDefinition[],
  strictFractionalCheck = true
): { outputQty: number; factorToBase: number; uom: UomDefinition } {
  if (!Number.isFinite(qtyBase) || qtyBase < 0) {
    throw new Error('A quantidade na unidade base deve ser um número válido e não negativo.');
  }

  const uom = findUom(toUomCode, baseUom, uoms);
  const rawOutput = qtyBase / uom.factorToBase;

  if (strictFractionalCheck && !uom.allowsFractional && !isEffectivelyInteger(rawOutput)) {
    throw new Error(
      `Conversão resultaria em quantidade fraccionária (${roundUomQty(rawOutput)} ${uom.uomCode}) não permitida para "${uom.uomName}".`
    );
  }

  const outputQty = !uom.allowsFractional && isEffectivelyInteger(rawOutput)
    ? Math.round(rawOutput)
    : roundUomQty(rawOutput);

  return { outputQty, factorToBase: uom.factorToBase, uom };
}

/**
 * Converte uma quantidade directamente entre duas UOMs configuradas do mesmo artigo.
 */
export function convertUom(
  qty: number,
  fromUomCode: string,
  toUomCode: string,
  baseUom: string,
  uoms: UomDefinition[],
  strictTargetFractional = true
): UomConversionResult {
  const normalizedBase = normalizeCode(baseUom);
  const stepToBase = toBaseUnit(qty, fromUomCode, normalizedBase, uoms);
  const stepToTarget = fromBaseUnit(
    stepToBase.baseQty,
    toUomCode,
    normalizedBase,
    uoms,
    strictTargetFractional
  );

  return {
    inputQty: roundUomQty(qty),
    fromUom: normalizeCode(fromUomCode),
    toUom: normalizeCode(toUomCode),
    outputQty: stepToTarget.outputQty,
    baseQty: stepToBase.baseQty,
    baseUom: normalizedBase,
    factorApplied: Math.round((stepToBase.factorToBase / stepToTarget.factorToBase) * RATIO_PRECISION_FACTOR) / RATIO_PRECISION_FACTOR,
  };
}
