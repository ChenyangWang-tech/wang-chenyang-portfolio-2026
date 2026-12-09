'use strict';

(function exposeComponentPlan(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.V5ComponentPlan = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function createComponentPlanApi() {
  const TEMPLATE_IDS = Object.freeze(['general', 'member_day']);
  const STAGES = Object.freeze([
    'analyzing', 'clarification_required', 'planning', 'template_selected',
    'component_plan_ready', 'generating_hero', 'assembling', 'completed', 'failed', 'ready'
  ]);

  const COMPONENT_DEFINITIONS = Object.freeze({
    couponHorizontal: component('couponHorizontal', '横版优惠券', ['general'], 10, { count: integerRule(1, 3, 3) }),
    couponVertical: component('couponVertical', '竖版优惠券', ['general'], 10, { count: integerRule(1, 4, 4) }),
    primaryTabs: component('primaryTabs', '一级 Tab', ['general', 'member_day'], 20, { count: integerRule(2, 6, 4) }),
    secondaryTabs: component('secondaryTabs', '二级 Tab', ['general', 'member_day'], 30, { count: integerRule(2, 6, 4) }),
    moduleTitle: component('moduleTitle', '模块标题', ['general', 'member_day'], 35, { businessType: enumRule(['hotel', 'flight', 'fun'], 'hotel') }),
    hotelList: component('hotelList', '酒店列表', ['general', 'member_day'], 40, { count: integerRule(1, 5, 3) }),
    flightList: component('flightList', '机票列表', ['general'], 50, { count: integerRule(1, 5, 3) }),
    funList: component('funList', '玩乐列表', ['general', 'member_day'], 60, { count: integerRule(1, 6, 3) }),
    memberTabs: component('memberTabs', '会员三重礼 Tab', ['member_day'], 10, {}),
    memberGift1: component('memberGift1', '一重礼', ['member_day'], 20, {}),
    memberGift2: component('memberGift2', '二重礼', ['member_day'], 30, {}),
    memberGift3: component('memberGift3', '三重礼', ['member_day'], 40, {})
  });

  const TEMPLATE_REGISTRY = Object.freeze({
    general: template('通用模板',
      ['couponHorizontal', 'couponVertical', 'primaryTabs', 'secondaryTabs', 'moduleTitle', 'hotelList', 'flightList', 'funList'],
      ['couponHorizontal', 'primaryTabs', 'secondaryTabs', 'hotelList', 'flightList', 'funList'],
      ['primaryTabs', 'secondaryTabs'],
      ['核心业务范围', '主要利益机制']
    ),
    member_day: template('会员日模板',
      ['memberTabs', 'memberGift1', 'memberGift2', 'memberGift3', 'primaryTabs', 'secondaryTabs', 'moduleTitle', 'hotelList', 'funList'],
      ['memberTabs', 'memberGift1', 'memberGift2', 'memberGift3', 'primaryTabs', 'secondaryTabs', 'hotelList', 'funList'],
      ['memberTabs', 'memberGift1', 'memberGift2', 'memberGift3'],
      ['会员组织机制', '等级/积分/任务/多重礼权益结构']
    )
  });

  function integerRule(min, max, fallback) { return Object.freeze({ type: 'integer', min, max, default: fallback }); }
  function enumRule(values, fallback) { return Object.freeze({ type: 'enum', values: Object.freeze(values), default: fallback }); }
  function component(componentId, label, templates, defaultOrder, allowedParams) {
    return Object.freeze({ componentId, label, templates: Object.freeze(templates), allowedParams: Object.freeze(allowedParams), defaultParams: Object.freeze(defaultParams(allowedParams)), required: false, repeatable: false, defaultOrder, legalOrder: Object.freeze([Math.max(0, defaultOrder - 5), defaultOrder + 5]) });
  }
  function template(label, allowedComponents, defaultComponents, requiredComponents, requiredInformation) {
    const componentOrder = Object.fromEntries(defaultComponents.map((componentId, index) => [componentId, (index + 1) * 10]));
    for (const componentId of allowedComponents) if (!componentOrder[componentId]) componentOrder[componentId] = COMPONENT_DEFINITIONS[componentId]?.defaultOrder || 90;
    if (allowedComponents.includes('moduleTitle')) {
      const businessOrders = ['hotelList', 'flightList', 'funList'].map(id => componentOrder[id]).filter(Number.isFinite);
      if (businessOrders.length) componentOrder.moduleTitle = Math.max(1, Math.min(...businessOrders) - 5);
    }
    return Object.freeze({ label, allowedComponents: Object.freeze(allowedComponents), defaultComponents: Object.freeze(defaultComponents), requiredComponents: Object.freeze(requiredComponents), requiredInformation: Object.freeze(requiredInformation), componentOrder: Object.freeze(componentOrder), maxComponents: 12 });
  }
  function defaultParams(rules) {
    return Object.fromEntries(Object.entries(rules).map(([key, rule]) => [key, rule.default]));
  }
  function text(value, max = 300) { return Array.from(String(value || '').trim()).slice(0, max).join(''); }
  function normalizeTemplateId(value) { return TEMPLATE_IDS.includes(value) ? value : null; }

  function sanitizeParams(componentId, params) {
    const definition = COMPONENT_DEFINITIONS[componentId];
    const source = params && typeof params === 'object' && !Array.isArray(params) ? params : {};
    const result = {};
    for (const [key, rule] of Object.entries(definition?.allowedParams || {})) {
      const value = source[key];
      if (rule.type === 'integer') {
        const parsed = Number.isInteger(Number(value)) ? Number(value) : rule.default;
        result[key] = Math.max(rule.min, Math.min(rule.max, parsed));
      } else if (rule.type === 'enum') {
        result[key] = rule.values.includes(value) ? value : rule.default;
      }
    }
    return result;
  }

  function defaultPlan(templateId) {
    const templateDefinition = TEMPLATE_REGISTRY[normalizeTemplateId(templateId) || 'general'];
    return templateDefinition.defaultComponents.map(componentId => ({
      componentId,
      enabled: true,
      order: templateDefinition.componentOrder[componentId] || COMPONENT_DEFINITIONS[componentId].defaultOrder,
      params: sanitizeParams(componentId, {})
    }));
  }

  function validateComponentPlan(templateId, rawPlan, options = {}) {
    const safeTemplateId = normalizeTemplateId(templateId) || 'general';
    const templateDefinition = TEMPLATE_REGISTRY[safeTemplateId];
    const source = Array.isArray(rawPlan) ? rawPlan : [];
    const issues = [];
    const seen = new Set();
    const plan = [];
    for (const item of source.slice(0, templateDefinition.maxComponents * 2)) {
      if (!item || typeof item !== 'object') { issues.push('invalid_component_entry'); continue; }
      const componentId = text(item.componentId, 60);
      const definition = COMPONENT_DEFINITIONS[componentId];
      if (!definition) { issues.push(`unknown_component:${componentId || 'empty'}`); continue; }
      if (!templateDefinition.allowedComponents.includes(componentId)) { issues.push(`component_not_allowed:${componentId}`); continue; }
      if (seen.has(componentId)) { issues.push(`duplicate_component:${componentId}`); continue; }
      if (item.enabled === false) continue;
      seen.add(componentId);
      const requestedOrder = Number(item.order);
      const templateOrder = templateDefinition.componentOrder[componentId] || definition.defaultOrder;
      const minOrder = Math.max(0, templateOrder - 5), maxOrder = templateOrder + 5;
      const order = Number.isInteger(requestedOrder) && requestedOrder >= minOrder && requestedOrder <= maxOrder
        ? requestedOrder : templateOrder;
      if (order !== requestedOrder) issues.push(`invalid_order:${componentId}`);
      plan.push({ componentId, enabled: true, order, params: sanitizeParams(componentId, item.params) });
      if (plan.length >= templateDefinition.maxComponents) break;
    }
    for (const componentId of templateDefinition.requiredComponents) {
      if (seen.has(componentId)) continue;
      issues.push(`required_component_added:${componentId}`);
      plan.push({ componentId, enabled: true, order: templateDefinition.componentOrder[componentId] || COMPONENT_DEFINITIONS[componentId].defaultOrder, params: sanitizeParams(componentId, {}) });
    }
    const finalPlan = plan.length || options.allowEmpty
      ? plan
      : defaultPlan(safeTemplateId);
    return {
      templateId: safeTemplateId,
      componentPlan: finalPlan.sort((a, b) => a.order - b.order || a.componentId.localeCompare(b.componentId)),
      issues: Array.from(new Set(issues)),
      valid: issues.every(issue => issue.startsWith('required_component_added:'))
    };
  }

  function normalizeAnalysis(raw) {
    const source = raw && typeof raw === 'object' ? raw : {};
    const normalizePart = (part, fallback) => {
      const value = source[part] && typeof source[part] === 'object' ? source[part] : {};
      return { summary: text(value.summary, 240), status: ['confirmed', 'needs_clarification', 'inferred'].includes(value.status) ? value.status : fallback };
    };
    return { what: normalizePart('what', 'needs_clarification'), why: normalizePart('why', 'inferred'), how: normalizePart('how', 'needs_clarification') };
  }

  function normalizeClarificationQuestions(raw) {
    if (!Array.isArray(raw)) return [];
    const ids = new Set();
    return raw.slice(0, 3).map((question, index) => {
      const source = question && typeof question === 'object' ? question : {};
      const id = text(source.id, 60).replace(/[^a-z0-9_-]/gi, '') || `question_${index + 1}`;
      if (ids.has(id)) return null;
      ids.add(id);
      const type = source.type === 'multiple_choice' ? 'multiple_choice' : 'single_choice';
      const optionIds = new Set();
      const options = (Array.isArray(source.options) ? source.options : []).slice(0, 18).map((option, optionIndex) => {
        const rawOption = option && typeof option === 'object' ? option : {};
        const optionId = text(rawOption.id, 60).replace(/[^a-z0-9_-]/gi, '') || `option_${optionIndex + 1}`;
        if (optionIds.has(optionId)) return null;
        optionIds.add(optionId);
        const label = text(rawOption.label, 80);
        return label ? { id: optionId, label } : null;
      }).filter(Boolean);
      const fallbackOptions = [
        { id: 'ai_recommend', label: '请 AI 根据当前信息推荐' },
        { id: 'use_standard', label: '暂不确定，先按常规方案' }
      ];
      for (const option of fallbackOptions) {
        if (options.length >= 2) break;
        if (optionIds.has(option.id)) continue;
        optionIds.add(option.id);
        options.push(option);
      }
      const prompt = text(source.question, 240);
      if (!prompt) return null;
      return { id, question: prompt, reason: text(source.reason, 240), type, options };
    }).filter(Boolean);
  }

  function normalizeAnsweredClarifications(raw) {
    if (!Array.isArray(raw)) return [];
    const seen = new Set();
    return raw.slice(-12).map(entry => {
      const source = entry && typeof entry === 'object' ? entry : {};
      const questionId = text(source.questionId, 60).replace(/[^a-z0-9_-]/gi, '');
      if (!questionId || seen.has(questionId)) return null;
      seen.add(questionId);
      return { questionId, question: text(source.question, 240), answer: text(source.answer, 300), answeredAt: text(source.answeredAt, 40) };
    }).filter(Boolean);
  }

  return Object.freeze({ TEMPLATE_IDS, STAGES, COMPONENT_DEFINITIONS, TEMPLATE_REGISTRY, normalizeTemplateId, sanitizeParams, defaultPlan, validateComponentPlan, normalizeAnalysis, normalizeClarificationQuestions, normalizeAnsweredClarifications });
});
