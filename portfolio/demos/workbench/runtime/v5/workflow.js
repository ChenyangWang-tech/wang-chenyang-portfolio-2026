'use strict';

(function exposeWorkflow(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.V5Workflow = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function createWorkflowApi() {
  const STAGES = Object.freeze([
    { id: 'topic', label: '创建专题' },
    { id: 'expand', label: '渠道图拓展' },
    { id: 'site', label: '投放站点' },
    { id: 'export', label: '导出 / 保存' }
  ]);
  const STAGE_IDS = Object.freeze(STAGES.map(item => item.id));
  const STATUSES = Object.freeze(['pending', 'clarifying', 'confirmed', 'executing', 'completed', 'failed']);

  function text(value, max = 300) {
    return Array.from(String(value || '').trim()).slice(0, max).join('');
  }
  function emptyStage(id) {
    return { id, status: id === 'topic' ? 'clarifying' : 'pending', summary: '', questions: [], answers: [], output: {}, error: '', confirmedAt: '', completedAt: '' };
  }
  function createWorkflow() {
    return { currentStage: 'topic', stages: Object.fromEntries(STAGE_IDS.map(id => [id, emptyStage(id)])) };
  }
  function normalizeRecord(id, raw) {
    const source = raw && typeof raw === 'object' ? raw : {};
    const status = STATUSES.includes(source.status) ? source.status : (id === 'topic' ? 'clarifying' : 'pending');
    return {
      id,
      status,
      summary: text(source.summary, 500),
      questions: Array.isArray(source.questions) ? source.questions.slice(0, 3) : [],
      answers: Array.isArray(source.answers) ? source.answers.slice(-20) : [],
      output: source.output && typeof source.output === 'object' && !Array.isArray(source.output) ? source.output : {},
      error: text(source.error, 300),
      confirmedAt: text(source.confirmedAt, 40),
      completedAt: text(source.completedAt, 40)
    };
  }
  function normalizeWorkflow(raw) {
    const source = raw && typeof raw === 'object' ? raw : {};
    const workflow = createWorkflow();
    for (const id of STAGE_IDS) workflow.stages[id] = normalizeRecord(id, source.stages?.[id]);
    let blocked = false;
    for (const id of STAGE_IDS) {
      const stage = workflow.stages[id];
      if (blocked) Object.assign(stage, emptyStage(id), { status: 'pending' });
      if (stage.status !== 'completed') blocked = true;
    }
    const requested = STAGE_IDS.includes(source.currentStage) ? source.currentStage : 'topic';
    const firstOpen = STAGE_IDS.find(id => workflow.stages[id].status !== 'completed') || 'export';
    const requestedIndex = STAGE_IDS.indexOf(requested), openIndex = STAGE_IDS.indexOf(firstOpen);
    workflow.currentStage = requestedIndex <= openIndex ? requested : firstOpen;
    if (workflow.stages[workflow.currentStage].status === 'pending') workflow.stages[workflow.currentStage].status = 'clarifying';
    return workflow;
  }
  function canEnter(workflow, stageId) {
    const index = STAGE_IDS.indexOf(stageId);
    if (index < 0) return false;
    return index === 0 || STAGE_IDS.slice(0, index).every(id => workflow.stages[id]?.status === 'completed');
  }
  function setStage(workflow, stageId, patch) {
    const next = normalizeWorkflow(workflow);
    if (!canEnter(next, stageId)) return next;
    next.currentStage = stageId;
    next.stages[stageId] = normalizeRecord(stageId, { ...next.stages[stageId], ...patch });
    return next;
  }
  function begin(workflow, stageId) {
    return setStage(workflow, stageId, { status: 'clarifying', questions: [], answers: [], output: {}, error: '' });
  }
  function confirm(workflow, stageId) {
    const stage = workflow?.stages?.[stageId];
    if (!stage || stage.status !== 'clarifying' || stage.questions?.length) return normalizeWorkflow(workflow);
    return setStage(workflow, stageId, { status: 'confirmed', confirmedAt: new Date().toISOString(), error: '' });
  }
  function execute(workflow, stageId) {
    if (workflow?.stages?.[stageId]?.status !== 'confirmed') return normalizeWorkflow(workflow);
    return setStage(workflow, stageId, { status: 'executing', error: '' });
  }
  function complete(workflow, stageId) {
    if (!['confirmed', 'executing'].includes(workflow?.stages?.[stageId]?.status)) return normalizeWorkflow(workflow);
    return setStage(workflow, stageId, { status: 'completed', completedAt: new Date().toISOString(), questions: [], error: '' });
  }
  function fail(workflow, stageId, error) {
    return setStage(workflow, stageId, { status: 'failed', error: text(error, 300) || '执行失败' });
  }

  return Object.freeze({ STAGES, STAGE_IDS, STATUSES, createWorkflow, normalizeWorkflow, canEnter, setStage, begin, confirm, execute, complete, fail });
});
