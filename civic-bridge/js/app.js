/**
 * CivicBridge Application Logic
 * Manages community problem listings, helpers/organizations directory,
 * pledges, status updates, filtering, localStorage persistence, and form submissions.
 */
(function () {
  'use strict';

  const STORAGE_KEYS = {
    PROBLEMS: 'civicbridge_problems_v2',
    HELPERS: 'civicbridge_helpers_v2'
  };

  const URGENCY_RANK = {
    Critical: 4,
    High: 3,
    Medium: 2,
    Low: 1
  };

  const CATEGORY_STYLES = {
    'Roads & Transport': { bg: 'bg-secondary-subtle text-secondary-emphasis', icon: 'bi-cone-striped' },
    'Water & Pipelines': { bg: 'bg-info-subtle text-info-emphasis', icon: 'bi-droplet-half' },
    'Schools & Education': { bg: 'bg-primary-subtle text-primary-emphasis', icon: 'bi-mortarboard' },
    'Power & Streetlights': { bg: 'bg-warning-subtle text-warning-emphasis', icon: 'bi-lightbulb' },
    'Healthcare Facilities': { bg: 'bg-danger-subtle text-danger-emphasis', icon: 'bi-hospital' },
    'Civic & Public Spaces': { bg: 'bg-success-subtle text-success-emphasis', icon: 'bi-building' }
  };

  const URGENCY_STYLES = {
    Critical: { badge: 'text-bg-danger', dot: '#dc2626' },
    High: { badge: 'text-bg-warning', dot: '#d97706' },
    Medium: { badge: 'text-bg-info', dot: '#0284c7' },
    Low: { badge: 'text-bg-light border text-secondary', dot: '#64748b' }
  };

  const STATUS_STYLES = {
    Open: 'bg-danger-subtle text-danger-emphasis border border-danger-subtle',
    'In Progress': 'bg-warning-subtle text-warning-emphasis border border-warning-subtle',
    Resolved: 'bg-success-subtle text-success-emphasis border border-success-subtle'
  };

  function getSeedProblems() {
    return [
      {
        id: 'prob-101',
        title: 'Severe road damage & deep potholes on Main Market–Bus Stand Road',
        category: 'Roads & Transport',
        urgency: 'Critical',
        status: 'Open',
        location: 'Main Market Road to Bus Stand, Ward 3 (City Center)',
        description:
          'Heavy monsoon traffic and utility trenching have left deep potholes and broken asphalt along a 1.2 km stretch used daily by ambulances, school buses, and commuters. Needs road resurfacing crew, gravel aggregate, bitumen patching, and warning barriers.',
        reporterName: 'Rajesh Sharma',
        reporterEmail: 'rajesh.sharma@ward3civic.org',
        reporterPhone: '+1 555 214 8832',
        createdAt: '2026-12-12T09:15:00.000Z',
        pledges: []
      },
      {
        id: 'prob-102',
        title: 'Broken drinking water pipeline & low supply in Sundarpur Village',
        category: 'Water & Pipelines',
        urgency: 'Critical',
        status: 'In Progress',
        location: 'East Hamlet Pipeline Junction, Sundarpur Village',
        description:
          'The main 4-inch galvanized drinking water pipeline has corroded and burst at two joints, causing clean water loss and mud contamination for 140 village households. Seeking plumbers, HDPE replacement pipes, joint valves, and water board coordination.',
        reporterName: 'Lakshmi Devi',
        reporterEmail: 'lakshmi@sundarpurgram.org',
        reporterPhone: '+1 555 309 4410',
        createdAt: '2026-12-11T16:40:00.000Z',
        pledges: [
          {
            id: 'plg-1',
            name: 'JalSetu Water Trust',
            email: 'team@jalsetutrust.org',
            role: 'Nonprofit / NGO',
            supportType: 'Supplies & Equipment',
            message: 'Supplying 120 meters of HDPE pipe, pressure couplings, and two water technicians this Saturday.',
            createdAt: '2026-12-12T10:30:00.000Z'
          }
        ]
      },
      {
        id: 'prob-103',
        title: 'School water pipeline facility & roof reconstruction at Primary School',
        category: 'Schools & Education',
        urgency: 'High',
        status: 'Open',
        location: 'Government Primary School, Kaveri Nagar Village',
        description:
          'Over 210 village students lack a functional drinking water pipeline tap station, and two classroom concrete roofs leak heavily during rain. Requires water tank plumbing, filtered tap points, roof waterproofing, and boundary wall reconstruction.',
        reporterName: 'Meena Kumari',
        reporterEmail: 'mkumari@kaverischool.org',
        reporterPhone: '+1 555 612 3390',
        createdAt: '2026-12-10T11:05:00.000Z',
        pledges: []
      },
      {
        id: 'prob-104',
        title: 'Collapsed stormwater culvert & drainage reconstruction in Sector 7',
        category: 'Civic & Public Spaces',
        urgency: 'High',
        status: 'In Progress',
        location: 'Station Road & Lowland Colony, City Sector 7',
        description:
          'A collapsed concrete culvert slab blocks the main roadside stormwater drain, flooding 35 homes and neighborhood shops during rainfall. Needs civil masonry volunteers, precast RCC drain slabs, and desilting support.',
        reporterName: 'Anil Verma',
        reporterEmail: 'anil.verma@sector7resident.org',
        reporterPhone: '+1 555 881 1904',
        createdAt: '2026-12-09T13:30:00.000Z',
        pledges: [
          {
            id: 'plg-2',
            name: 'BuildTogether Civil Guild',
            email: 'projects@buildtogether.org',
            role: 'Civic / Student Group',
            supportType: 'Hands-on Volunteering',
            message: 'Civil engineering team inspected the culvert and scheduled slab casting with 10 masons.',
            createdAt: '2026-12-10T15:15:00.000Z'
          }
        ]
      },
      {
        id: 'prob-105',
        title: 'Damaged streetlights & uncovered feeder box at Rampur Highway Crossing',
        category: 'Power & Streetlights',
        urgency: 'High',
        status: 'Open',
        location: 'NH-14 Service Crossing, Rampur Village',
        description:
          'Eight streetlight poles along the village market road are non-functional and one electrical junction box has a broken cover, creating evening hazards for pedestrians and cyclists. Need certified electricians, LED fixtures, or solar streetlamp sponsors.',
        reporterName: 'Suresh Patel',
        reporterEmail: 'suresh.patel@rampurdev.org',
        reporterPhone: '+1 555 442 7781',
        createdAt: '2026-12-08T18:20:00.000Z',
        pledges: []
      },
      {
        id: 'prob-106',
        title: 'Village Primary Health Sub-Center building & clean water tank repair',
        category: 'Healthcare Facilities',
        urgency: 'Medium',
        status: 'Open',
        location: 'Block Primary Health Sub-Center, Greenfield Ward',
        description:
          'Plaster is peeling inside the maternity checkup room, two clinic windows are broken, and the facility needs an overhead water storage tank and pipeline connection for sterile sanitation. Looking for builders, painters, and plumbing sponsors.',
        reporterName: 'Dr. Farah Siddiqui',
        reporterEmail: 'farah.s@greenfieldclinic.org',
        reporterPhone: '+1 555 774 2098',
        createdAt: '2026-12-07T10:15:00.000Z',
        pledges: []
      },
      {
        id: 'prob-107',
        title: 'Village canal bridge approach erosion & broken pedestrian railing',
        category: 'Roads & Transport',
        urgency: 'Medium',
        status: 'Open',
        location: 'Nadiya Canal Footbridge, West Village Border',
        description:
          'Seasonal water runoff eroded soil beneath the concrete bridge approach ramp connecting village farms and students to the city highway, and 15 meters of steel guardrail is bent. Needs stone pitching, concrete fill, and welding repairs.',
        reporterName: 'Harish Gowda',
        reporterEmail: 'hgowda@westvillage.org',
        reporterPhone: '',
        createdAt: '2026-12-06T08:45:00.000Z',
        pledges: []
      },
      {
        id: 'prob-108',
        title: 'Community library & youth vocational hall reconstruction',
        category: 'Civic & Public Spaces',
        urgency: 'Low',
        status: 'Resolved',
        location: 'Old Panchayat Bhavan, Ward 1',
        description:
          'Reconstructed damaged flooring, electrical wiring, ceiling fans, and study desks at the neighborhood community hall so village youth and city trainees have a clean, well-lit space for evening classes and civic meetings.',
        reporterName: 'Samuel Okafor',
        reporterEmail: 'sokafor@ward1council.org',
        reporterPhone: '',
        createdAt: '2026-11-28T10:00:00.000Z',
        pledges: [
          {
            id: 'plg-3',
            name: 'BuildTogether Civil Guild',
            email: 'projects@buildtogether.org',
            role: 'Civic / Student Group',
            supportType: 'Hands-on Volunteering',
            message: 'Completed floor tiling, safe rewiring, and donated 12 steel study benches.',
            createdAt: '2026-12-02T16:30:00.000Z'
          }
        ]
      }
    ];
  }

  function getSeedHelpers() {
    return [
      {
        id: 'hlp-201',
        type: 'Organization',
        name: 'BuildTogether Civil Guild',
        email: 'projects@buildtogether.org',
        phone: '+1 555 839 4050',
        category: 'Roads & Transport',
        location: 'City Wards & Surrounding Villages',
        website: 'https://buildtogether.example.org',
        bio: 'Civil engineers, masons, and volunteer builders assisting with road patching, culvert slabs, bridge approach repairs, and public building reconstruction.'
      },
      {
        id: 'hlp-202',
        type: 'Organization',
        name: 'JalSetu Water Trust',
        email: 'team@jalsetutrust.org',
        phone: '+1 555 610 2234',
        category: 'Water & Pipelines',
        location: 'Rural Gram Panchayats & Suburbs',
        website: 'https://jalsetu.example.org',
        bio: 'Water-supply engineers and plumbers repairing leaking village drinking water pipelines, overhead tanks, and school tap stations.'
      },
      {
        id: 'hlp-203',
        type: 'Organization',
        name: 'VidyaInfra Reconstruction Foundation',
        email: 'support@vidyainfra.org',
        phone: '+1 555 398 1122',
        category: 'Schools & Education',
        location: 'District Schools & Rural Blocks',
        website: 'https://vidyainfra.example.org',
        bio: 'Nonprofit mobilizing funding and contractors to rebuild classroom roofs, school sanitation blocks, boundary walls, and clean water facilities.'
      },
      {
        id: 'hlp-204',
        type: 'Organization',
        name: 'SuryaGrid Civic Electricians',
        email: 'outreach@suryagrid.org',
        phone: '+1 555 724 9180',
        category: 'Power & Streetlights',
        location: 'Highway Crossings & Village Roads',
        website: 'https://suryagrid.example.org',
        bio: 'Licensed electrical crew and solar installers restoring broken streetlamps, safe junction boxes, and solar poles for rural roads.'
      },
      {
        id: 'hlp-205',
        type: 'Volunteer',
        name: 'Arjun Deshmukh (Civil Engineer)',
        email: 'arjun.civil@example.org',
        phone: '+1 555 901 6678',
        category: 'Civic & Public Spaces',
        location: 'All Metro Wards & East Villages',
        website: '',
        bio: 'Structural and drainage engineer offering pro-bono site inspections, material estimates, and reconstruction supervision.'
      },
      {
        id: 'hlp-206',
        type: 'Volunteer',
        name: 'Dr. Kavita Rao',
        email: 'kavita.rao@example.org',
        phone: '+1 555 519 8840',
        category: 'Healthcare Facilities',
        location: 'Greenfield Ward & Rural Sub-Centers',
        website: '',
        bio: 'Public health coordinator connecting local contractors and medical equipment donors to upgrade village and ward health centers.'
      }
    ];
  }

  // --- State Management ---

  const state = {
    problems: [],
    helpers: [],
    helperFilter: 'all',
    activeDetailProblemId: null
  };

  function loadState() {
    try {
      const savedProblems = localStorage.getItem(STORAGE_KEYS.PROBLEMS);
      const savedHelpers = localStorage.getItem(STORAGE_KEYS.HELPERS);
      state.problems = savedProblems ? JSON.parse(savedProblems) : getSeedProblems();
      state.helpers = savedHelpers ? JSON.parse(savedHelpers) : getSeedHelpers();
      if (!Array.isArray(state.problems) || state.problems.length === 0) {
        state.problems = getSeedProblems();
      }
      if (!Array.isArray(state.helpers) || state.helpers.length === 0) {
        state.helpers = getSeedHelpers();
      }
    } catch (err) {
      state.problems = getSeedProblems();
      state.helpers = getSeedHelpers();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEYS.PROBLEMS, JSON.stringify(state.problems));
      localStorage.setItem(STORAGE_KEYS.HELPERS, JSON.stringify(state.helpers));
    } catch (err) {
      // Ignore storage quota errors in private browsing modes
    }
  }

  // --- Utilities ---

  function escapeHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return 'Recently';
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  function showToast(title, message, isError) {
    const toastEl = document.getElementById('civicToast');
    const iconEl = document.getElementById('civicToastIcon');
    const titleEl = document.getElementById('civicToastTitle');
    const bodyEl = document.getElementById('civicToastBody');

    if (!toastEl) return;

    titleEl.textContent = title;
    bodyEl.textContent = message;
    iconEl.className = isError
      ? 'bi bi-exclamation-triangle-fill text-danger fs-5'
      : 'bi bi-check-circle-fill text-success fs-5';

    const toastInstance = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 4000 });
    toastInstance.show();
  }

  // --- Rendering ---

  function renderStats() {
    const totalProblems = state.problems.length;
    const totalHelpers = state.helpers.length;
    const inProgress = state.problems.filter(function (p) {
      return p.status === 'In Progress';
    }).length;
    const resolved = state.problems.filter(function (p) {
      return p.status === 'Resolved';
    }).length;

    document.getElementById('statTotalProblems').textContent = totalProblems;
    document.getElementById('statTotalHelpers').textContent = totalHelpers;
    document.getElementById('statInProgress').textContent = inProgress;
    document.getElementById('statResolved').textContent = resolved;
  }

  function getFilteredProblems() {
    const query = document.getElementById('filterSearch').value.trim().toLowerCase();
    const category = document.getElementById('filterCategory').value;
    const status = document.getElementById('filterStatus').value;
    const urgency = document.getElementById('filterUrgency').value;
    const sortBy = document.getElementById('filterSort').value;

    const filtered = state.problems.filter(function (p) {
      const matchesQuery =
        !query ||
        p.title.toLowerCase().indexOf(query) !== -1 ||
        p.description.toLowerCase().indexOf(query) !== -1 ||
        p.location.toLowerCase().indexOf(query) !== -1 ||
        p.reporterName.toLowerCase().indexOf(query) !== -1;

      const matchesCategory = category === 'all' || p.category === category;
      const matchesStatus = status === 'all' || p.status === status;
      const matchesUrgency = urgency === 'all' || p.urgency === urgency;

      return matchesQuery && matchesCategory && matchesStatus && matchesUrgency;
    });

    filtered.sort(function (a, b) {
      if (sortBy === 'urgent') {
        const diff = (URGENCY_RANK[b.urgency] || 0) - (URGENCY_RANK[a.urgency] || 0);
        if (diff !== 0) return diff;
      } else if (sortBy === 'supported') {
        const diff = (b.pledges ? b.pledges.length : 0) - (a.pledges ? a.pledges.length : 0);
        if (diff !== 0) return diff;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return filtered;
  }

  function renderProblems() {
    const grid = document.getElementById('problemsGrid');
    const emptyState = document.getElementById('problemsEmptyState');
    const countLabel = document.getElementById('problemsCountLabel');
    const items = getFilteredProblems();

    countLabel.textContent =
      'Showing ' + items.length + ' of ' + state.problems.length + ' issues';

    if (items.length === 0) {
      grid.innerHTML = '';
      emptyState.classList.remove('d-none');
      return;
    }

    emptyState.classList.add('d-none');

    grid.innerHTML = items
      .map(function (problem) {
        const catStyle = CATEGORY_STYLES[problem.category] || {
          bg: 'bg-light text-dark',
          icon: 'bi-tag'
        };
        const urgStyle = URGENCY_STYLES[problem.urgency] || {
          badge: 'text-bg-secondary',
          dot: '#64748b'
        };
        const statusClass = STATUS_STYLES[problem.status] || 'text-bg-light';
        const pledgeCount = problem.pledges ? problem.pledges.length : 0;
        const isResolved = problem.status === 'Resolved';

        return (
          '<div class="col">' +
          '<article class="card h-100 bg-white problem-card">' +
          '<div class="card-body d-flex flex-column p-4">' +
          '<div class="d-flex justify-content-between align-items-start gap-2 mb-2">' +
          '<span class="badge rounded-pill ' +
          catStyle.bg +
          '">' +
          '<i class="bi ' +
          catStyle.icon +
          ' me-1"></i>' +
          escapeHtml(problem.category) +
          '</span>' +
          '<span class="badge rounded-pill ' +
          statusClass +
          '">' +
          escapeHtml(problem.status) +
          '</span>' +
          '</div>' +
          '<h3 class="h5 fw-bold mb-2">' +
          escapeHtml(problem.title) +
          '</h3>' +
          '<p class="text-secondary small line-clamp-3 mb-3">' +
          escapeHtml(problem.description) +
          '</p>' +
          '<div class="mt-auto">' +
          '<div class="d-flex flex-wrap align-items-center gap-2 small text-muted mb-2">' +
          '<span><i class="bi bi-geo-alt-fill text-danger me-1"></i>' +
          escapeHtml(problem.location) +
          '</span>' +
          '</div>' +
          '<div class="d-flex justify-content-between align-items-center small mb-3 pt-2 border-top">' +
          '<span class="badge ' +
          urgStyle.badge +
          '">' +
          '<span class="urgency-dot" style="background-color: ' +
          (problem.urgency === 'Low' ? urgStyle.dot : '#ffffff') +
          '"></span>' +
          escapeHtml(problem.urgency) +
          ' Urgency</span>' +
          '<span class="text-secondary fw-semibold">' +
          '<i class="bi bi-people me-1 text-success"></i>' +
          pledgeCount +
          (pledgeCount === 1 ? ' helper pledged' : ' helpers pledged') +
          '</span>' +
          '</div>' +
          '<div class="d-flex gap-2">' +
          '<button type="button" class="btn btn-outline-secondary btn-sm flex-fill" data-action="view-problem" data-id="' +
          escapeHtml(problem.id) +
          '">' +
          '<i class="bi bi-eye me-1"></i>Details' +
          '</button>' +
          '<button type="button" class="btn ' +
          (isResolved ? 'btn-outline-success' : 'btn-civic') +
          ' btn-sm flex-fill" data-action="offer-help" data-id="' +
          escapeHtml(problem.id) +
          '"' +
          (isResolved ? ' disabled' : '') +
          '>' +
          '<i class="bi ' +
          (isResolved ? 'bi-check-all' : 'bi-hand-thumbs-up') +
          ' me-1"></i>' +
          (isResolved ? 'Resolved' : 'Offer Help') +
          '</button>' +
          '</div>' +
          '</div>' +
          '</div>' +
          '<div class="card-footer bg-transparent border-top-0 px-4 pb-3 pt-0 d-flex justify-content-between small text-muted">' +
          '<span>By ' +
          escapeHtml(problem.reporterName) +
          '</span>' +
          '<span>' +
          escapeHtml(formatDate(problem.createdAt)) +
          '</span>' +
          '</div>' +
          '</article>' +
          '</div>'
        );
      })
      .join('');
  }

  function renderHelpers() {
    const grid = document.getElementById('helpersGrid');
    const countLabel = document.getElementById('helpersCountLabel');

    const filtered = state.helpers.filter(function (h) {
      return state.helperFilter === 'all' || h.type === state.helperFilter;
    });

    countLabel.textContent =
      filtered.length +
      (filtered.length === 1 ? ' active helper / organization' : ' active helpers & organizations');

    grid.innerHTML = filtered
      .map(function (helper) {
        const isOrg = helper.type === 'Organization';
        const catStyle = CATEGORY_STYLES[helper.category] || {
          bg: 'bg-light text-dark',
          icon: 'bi-tag'
        };

        const websiteHtml = helper.website
          ? '<a href="' +
            escapeHtml(helper.website) +
            '" target="_blank" rel="noopener noreferrer" class="small text-decoration-none">' +
            '<i class="bi bi-box-arrow-up-right me-1"></i>Website</a>'
          : '';

        return (
          '<div class="col">' +
          '<article class="card h-100 bg-white helper-card">' +
          '<div class="card-body d-flex flex-column p-4">' +
          '<div class="d-flex justify-content-between align-items-start gap-2 mb-2">' +
          '<span class="badge ' +
          (isOrg ? 'bg-primary-subtle text-primary-emphasis' : 'bg-info-subtle text-info-emphasis') +
          '">' +
          '<i class="bi ' +
          (isOrg ? 'bi-building' : 'bi-person-heart') +
          ' me-1"></i>' +
          escapeHtml(helper.type) +
          '</span>' +
          '<span class="badge rounded-pill ' +
          catStyle.bg +
          '">' +
          escapeHtml(helper.category) +
          '</span>' +
          '</div>' +
          '<h3 class="h5 fw-bold mb-1">' +
          escapeHtml(helper.name) +
          ' <i class="bi bi-patch-check-fill text-success small" title="Verified Profile"></i></h3>' +
          '<div class="small text-muted mb-2">' +
          '<i class="bi bi-geo-alt me-1"></i>' +
          escapeHtml(helper.location) +
          '</div>' +
          '<p class="text-secondary small mb-3">' +
          escapeHtml(helper.bio) +
          '</p>' +
          '<div class="mt-auto pt-2 border-top d-flex justify-content-between align-items-center small">' +
          '<span class="text-muted text-truncate me-2"><i class="bi bi-envelope me-1"></i>' +
          escapeHtml(helper.email) +
          '</span>' +
          websiteHtml +
          '</div>' +
          '</div>' +
          '</article>' +
          '</div>'
        );
      })
      .join('');
  }

  function renderAll() {
    renderStats();
    renderProblems();
    renderHelpers();
  }

  // --- Modal Helpers ---

  function openOfferHelpModal(problemId) {
    const problem = state.problems.find(function (p) {
      return p.id === problemId;
    });
    if (!problem) return;

    document.getElementById('pledgeProblemId').value = problem.id;
    document.getElementById('pledgeProblemSummary').innerHTML =
      '<div class="fw-semibold">' +
      escapeHtml(problem.title) +
      '</div>' +
      '<div class="small text-secondary"><i class="bi bi-geo-alt me-1"></i>' +
      escapeHtml(problem.location) +
      ' &middot; ' +
      escapeHtml(problem.category) +
      '</div>';

    const form = document.getElementById('offerHelpForm');
    form.reset();
    document.getElementById('pledgeProblemId').value = problem.id;
    window.CivicValidation.clearFormValidation(form);
    document.getElementById('pledgeMessageCounter').textContent = '0 / 400';

    bootstrap.Modal.getOrCreateInstance(document.getElementById('offerHelpModal')).show();
  }

  function openProblemDetailModal(problemId) {
    const problem = state.problems.find(function (p) {
      return p.id === problemId;
    });
    if (!problem) return;

    state.activeDetailProblemId = problem.id;

    const catStyle = CATEGORY_STYLES[problem.category] || { bg: 'bg-light text-dark', icon: 'bi-tag' };
    const urgStyle = URGENCY_STYLES[problem.urgency] || { badge: 'text-bg-secondary' };
    const statusClass = STATUS_STYLES[problem.status] || 'text-bg-light';

    document.getElementById('detailBadges').innerHTML =
      '<span class="badge rounded-pill ' +
      catStyle.bg +
      '">' +
      escapeHtml(problem.category) +
      '</span>' +
      '<span class="badge ' +
      urgStyle.badge +
      '">' +
      escapeHtml(problem.urgency) +
      ' Urgency</span>' +
      '<span class="badge rounded-pill ' +
      statusClass +
      '">' +
      escapeHtml(problem.status) +
      '</span>';

    document.getElementById('detailTitle').textContent = problem.title;
    document.getElementById('detailMeta').innerHTML =
      '<i class="bi bi-geo-alt-fill text-danger me-1"></i>' +
      escapeHtml(problem.location) +
      ' &bull; Reported ' +
      escapeHtml(formatDate(problem.createdAt));
    document.getElementById('detailDescription').textContent = problem.description;

    const phonePart = problem.reporterPhone
      ? ' &middot; <i class="bi bi-telephone ms-1 me-1"></i>' + escapeHtml(problem.reporterPhone)
      : '';
    document.getElementById('detailReporter').innerHTML =
      '<div><strong>Reported by:</strong> ' +
      escapeHtml(problem.reporterName) +
      '</div>' +
      '<div class="text-muted"><i class="bi bi-envelope me-1"></i>' +
      escapeHtml(problem.reporterEmail) +
      phonePart +
      '</div>';

    document.getElementById('detailStatusSelect').value = problem.status;

    const offerBtn = document.getElementById('detailOfferHelpBtn');
    offerBtn.disabled = problem.status === 'Resolved';
    offerBtn.innerHTML =
      problem.status === 'Resolved'
        ? '<i class="bi bi-check-all me-1"></i>Issue Resolved'
        : '<i class="bi bi-plus-circle me-1"></i>Offer Help';

    const pledgesList = document.getElementById('detailPledgesList');
    const pledges = problem.pledges || [];
    if (pledges.length === 0) {
      pledgesList.innerHTML =
        '<div class="p-3 text-center small text-secondary bg-light rounded-3 border">' +
        'No helpers have pledged yet. Be the first person or organization to step in!' +
        '</div>';
    } else {
      pledgesList.innerHTML = pledges
        .map(function (plg) {
          return (
            '<div class="pledge-item p-3">' +
            '<div class="d-flex justify-content-between align-items-start gap-2 mb-1">' +
            '<div><strong>' +
            escapeHtml(plg.name) +
            '</strong> <span class="badge bg-white text-dark border ms-1">' +
            escapeHtml(plg.role) +
            '</span></div>' +
            '<span class="badge bg-success-subtle text-success-emphasis">' +
            escapeHtml(plg.supportType) +
            '</span>' +
            '</div>' +
            '<p class="small mb-1">' +
            escapeHtml(plg.message) +
            '</p>' +
            '<div class="small text-muted">' +
            '<i class="bi bi-envelope me-1"></i>' +
            escapeHtml(plg.email) +
            ' &middot; ' +
            escapeHtml(formatDate(plg.createdAt)) +
            '</div>' +
            '</div>'
          );
        })
        .join('');
    }

    bootstrap.Modal.getOrCreateInstance(document.getElementById('problemDetailModal')).show();
  }

  // --- Form & Event Initialization ---

  function initForms() {
    const V = window.CivicValidation;

    // 1. Report Problem Form Validation & Submission
    const reportForm = document.getElementById('reportProblemForm');
    const summaryEl = document.getElementById('problemValidationSummary');

    const updateTitleCounter = V.bindCharCounter(
      document.getElementById('problemTitle'),
      document.getElementById('problemTitleCounter'),
      100
    );
    const updateDescCounter = V.bindCharCounter(
      document.getElementById('problemDescription'),
      document.getElementById('problemDescriptionCounter'),
      600
    );

    const problemRules = [
      {
        label: 'Full Name',
        element: document.getElementById('reporterName'),
        errorElement: document.getElementById('reporterNameError'),
        validator: V.validatePersonName
      },
      {
        label: 'Email Address',
        element: document.getElementById('reporterEmail'),
        errorElement: document.getElementById('reporterEmailError'),
        validator: V.validateEmail
      },
      {
        label: 'Phone Number',
        element: document.getElementById('reporterPhone'),
        errorElement: document.getElementById('reporterPhoneError'),
        validator: function (val) {
          return V.validatePhone(val, { required: false });
        }
      },
      {
        label: 'Neighborhood / Location',
        element: document.getElementById('problemLocation'),
        errorElement: document.getElementById('problemLocationError'),
        validator: function (val) {
          return V.validateTextLength(val, { min: 3, max: 80, label: 'Location' });
        }
      },
      {
        label: 'Problem Title',
        element: document.getElementById('problemTitle'),
        errorElement: document.getElementById('problemTitleError'),
        validator: function (val) {
          return V.validateTextLength(val, { min: 8, max: 100, label: 'Problem title' });
        }
      },
      {
        label: 'Category',
        element: document.getElementById('problemCategory'),
        errorElement: document.getElementById('problemCategoryError'),
        validator: function (val) {
          return V.validateRequiredSelect(val, 'category');
        }
      },
      {
        label: 'Urgency Level',
        element: document.getElementById('problemUrgency'),
        errorElement: document.getElementById('problemUrgencyError'),
        validator: function (val) {
          return V.validateRequiredSelect(val, 'urgency level');
        }
      },
      {
        label: 'Detailed Description',
        element: document.getElementById('problemDescription'),
        errorElement: document.getElementById('problemDescriptionError'),
        validator: function (val) {
          return V.validateTextLength(val, { min: 25, max: 600, label: 'Description' });
        }
      },
      {
        label: 'Accuracy Confirmation',
        element: document.getElementById('problemTerms'),
        errorElement: document.getElementById('problemTermsError'),
        validator: function (checked) {
          return V.validateCheckbox(checked, 'You must confirm accuracy before submitting.');
        }
      }
    ];

    V.attachLiveValidation(problemRules, summaryEl);

    reportForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const isValid = V.validateFormRules(problemRules, summaryEl);
      if (!isValid) {
        showToast('Check Form Fields', 'Please fix the highlighted validation errors.', true);
        return;
      }

      const newProblem = {
        id: 'prob-' + Date.now(),
        title: document.getElementById('problemTitle').value.trim(),
        category: document.getElementById('problemCategory').value,
        urgency: document.getElementById('problemUrgency').value,
        status: 'Open',
        location: document.getElementById('problemLocation').value.trim(),
        description: document.getElementById('problemDescription').value.trim(),
        reporterName: document.getElementById('reporterName').value.trim(),
        reporterEmail: document.getElementById('reporterEmail').value.trim(),
        reporterPhone: document.getElementById('reporterPhone').value.trim(),
        createdAt: new Date().toISOString(),
        pledges: []
      };

      state.problems.unshift(newProblem);
      saveState();
      renderAll();

      reportForm.reset();
      V.clearFormValidation(reportForm, summaryEl);
      updateTitleCounter();
      updateDescCounter();

      showToast(
        'Problem Reported',
        'Your community issue is now live on the CivicBridge board.'
      );

      document.getElementById('problems-section').scrollIntoView({ behavior: 'smooth' });
    });

    document.getElementById('resetProblemFormBtn').addEventListener('click', function () {
      reportForm.reset();
      V.clearFormValidation(reportForm, summaryEl);
      updateTitleCounter();
      updateDescCounter();
    });

    // 2. Register Helper / Organization Modal Form
    const helperForm = document.getElementById('registerHelperForm');
    const updateBioCounter = V.bindCharCounter(
      document.getElementById('helperBio'),
      document.getElementById('helperBioCounter'),
      400
    );

    const helperRules = [
      {
        label: 'Name / Organization',
        element: document.getElementById('helperName'),
        errorElement: document.getElementById('helperNameError'),
        validator: function (val) {
          return V.validateEntityName(val, { min: 2, max: 80, label: 'Name' });
        }
      },
      {
        label: 'Contact Email',
        element: document.getElementById('helperEmail'),
        errorElement: document.getElementById('helperEmailError'),
        validator: V.validateEmail
      },
      {
        label: 'Contact Phone',
        element: document.getElementById('helperPhone'),
        errorElement: document.getElementById('helperPhoneError'),
        validator: function (val) {
          return V.validatePhone(val, { required: true });
        }
      },
      {
        label: 'Expertise Area',
        element: document.getElementById('helperCategory'),
        errorElement: document.getElementById('helperCategoryError'),
        validator: function (val) {
          return V.validateRequiredSelect(val, 'primary expertise area');
        }
      },
      {
        label: 'Service Area',
        element: document.getElementById('helperLocation'),
        errorElement: document.getElementById('helperLocationError'),
        validator: function (val) {
          return V.validateTextLength(val, { min: 2, max: 80, label: 'Service area' });
        }
      },
      {
        label: 'Website URL',
        element: document.getElementById('helperWebsite'),
        errorElement: document.getElementById('helperWebsiteError'),
        validator: function (val) {
          return V.validateUrl(val, { required: false });
        }
      },
      {
        label: 'Capabilities & Availability',
        element: document.getElementById('helperBio'),
        errorElement: document.getElementById('helperBioError'),
        validator: function (val) {
          return V.validateTextLength(val, { min: 15, max: 400, label: 'Capabilities' });
        }
      },
      {
        label: 'Directory Consent',
        element: document.getElementById('helperConsent'),
        errorElement: document.getElementById('helperConsentError'),
        validator: function (checked) {
          return V.validateCheckbox(checked, 'Please agree to the directory listing terms.');
        }
      }
    ];

    V.attachLiveValidation(helperRules);

    helperForm.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!V.validateFormRules(helperRules)) {
        return;
      }

      const selectedType =
        document.querySelector('input[name="helperType"]:checked')?.value || 'Organization';

      const newHelper = {
        id: 'hlp-' + Date.now(),
        type: selectedType,
        name: document.getElementById('helperName').value.trim(),
        email: document.getElementById('helperEmail').value.trim(),
        phone: document.getElementById('helperPhone').value.trim(),
        category: document.getElementById('helperCategory').value,
        location: document.getElementById('helperLocation').value.trim(),
        website: document.getElementById('helperWebsite').value.trim(),
        bio: document.getElementById('helperBio').value.trim()
      };

      state.helpers.unshift(newHelper);
      saveState();
      renderAll();

      helperForm.reset();
      V.clearFormValidation(helperForm);
      updateBioCounter();

      bootstrap.Modal.getOrCreateInstance(document.getElementById('registerHelperModal')).hide();
      showToast(
        'Welcome to CivicBridge',
        newHelper.name + ' has been added to the Active Helpers Directory.'
      );
    });

    // 3. Offer Help / Pledge Modal Form
    const offerHelpForm = document.getElementById('offerHelpForm');
    V.bindCharCounter(
      document.getElementById('pledgeMessage'),
      document.getElementById('pledgeMessageCounter'),
      400
    );

    const pledgeRules = [
      {
        label: 'Name or Organization',
        element: document.getElementById('pledgeName'),
        errorElement: document.getElementById('pledgeNameError'),
        validator: function (val) {
          return V.validateEntityName(val, { min: 2, max: 80, label: 'Name' });
        }
      },
      {
        label: 'Contact Email',
        element: document.getElementById('pledgeEmail'),
        errorElement: document.getElementById('pledgeEmailError'),
        validator: V.validateEmail
      },
      {
        label: 'Role',
        element: document.getElementById('pledgeRole'),
        errorElement: document.getElementById('pledgeRoleError'),
        validator: function (val) {
          return V.validateRequiredSelect(val, 'role');
        }
      },
      {
        label: 'Support Type',
        element: document.getElementById('pledgeSupportType'),
        errorElement: document.getElementById('pledgeSupportTypeError'),
        validator: function (val) {
          return V.validateRequiredSelect(val, 'support type');
        }
      },
      {
        label: 'Action Plan',
        element: document.getElementById('pledgeMessage'),
        errorElement: document.getElementById('pledgeMessageError'),
        validator: function (val) {
          return V.validateTextLength(val, { min: 15, max: 400, label: 'Action plan' });
        }
      }
    ];

    V.attachLiveValidation(pledgeRules);

    offerHelpForm.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!V.validateFormRules(pledgeRules)) {
        return;
      }

      const targetId = document.getElementById('pledgeProblemId').value;
      const problem = state.problems.find(function (p) {
        return p.id === targetId;
      });
      if (!problem) return;

      const newPledge = {
        id: 'plg-' + Date.now(),
        name: document.getElementById('pledgeName').value.trim(),
        email: document.getElementById('pledgeEmail').value.trim(),
        role: document.getElementById('pledgeRole').value,
        supportType: document.getElementById('pledgeSupportType').value,
        message: document.getElementById('pledgeMessage').value.trim(),
        createdAt: new Date().toISOString()
      };

      problem.pledges = problem.pledges || [];
      problem.pledges.unshift(newPledge);
      if (problem.status === 'Open') {
        problem.status = 'In Progress';
      }

      saveState();
      renderAll();

      bootstrap.Modal.getOrCreateInstance(document.getElementById('offerHelpModal')).hide();
      showToast(
        'Help Pledged!',
        'Thank you, ' + newPledge.name + '. Your support has been connected to this issue.'
      );
    });
  }

  function initInteractions() {
    // Problem Filters
    ['filterSearch', 'filterCategory', 'filterStatus', 'filterUrgency', 'filterSort'].forEach(
      function (id) {
        const el = document.getElementById(id);
        const evt = id === 'filterSearch' ? 'input' : 'change';
        el.addEventListener(evt, renderProblems);
      }
    );

    function resetProblemFilters() {
      document.getElementById('filterSearch').value = '';
      document.getElementById('filterCategory').value = 'all';
      document.getElementById('filterStatus').value = 'all';
      document.getElementById('filterUrgency').value = 'all';
      document.getElementById('filterSort').value = 'newest';
      renderProblems();
    }

    document.getElementById('clearFiltersBtn').addEventListener('click', resetProblemFilters);
    document.getElementById('resetFiltersEmptyBtn').addEventListener('click', resetProblemFilters);

    // Event delegation on Problems Grid
    document.getElementById('problemsGrid').addEventListener('click', function (event) {
      const btn = event.target.closest('button[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      const id = btn.dataset.id;

      if (action === 'view-problem') {
        openProblemDetailModal(id);
      } else if (action === 'offer-help') {
        openOfferHelpModal(id);
      }
    });

    // Helper Filter Pills
    document.querySelectorAll('[data-helper-filter]').forEach(function (pill) {
      pill.addEventListener('click', function () {
        document.querySelectorAll('[data-helper-filter]').forEach(function (btn) {
          btn.classList.remove('active');
        });
        pill.classList.add('active');
        state.helperFilter = pill.dataset.helperFilter;
        renderHelpers();
      });
    });

    // Problem Detail Modal Actions
    document.getElementById('detailSaveStatusBtn').addEventListener('click', function () {
      const problem = state.problems.find(function (p) {
        return p.id === state.activeDetailProblemId;
      });
      if (!problem) return;

      const nextStatus = document.getElementById('detailStatusSelect').value;
      problem.status = nextStatus;
      saveState();
      renderAll();
      openProblemDetailModal(problem.id);
      showToast('Status Updated', 'Issue status changed to "' + nextStatus + '".');
    });

    document.getElementById('detailOfferHelpBtn').addEventListener('click', function () {
      const targetId = state.activeDetailProblemId;
      if (!targetId) return;
      const detailModalEl = document.getElementById('problemDetailModal');
      detailModalEl.addEventListener(
        'hidden.bs.modal',
        function () {
          openOfferHelpModal(targetId);
        },
        { once: true }
      );
      bootstrap.Modal.getOrCreateInstance(detailModalEl).hide();
    });

    // Reset Demo Data
    document.getElementById('resetDemoDataBtn').addEventListener('click', function () {
      state.problems = getSeedProblems();
      state.helpers = getSeedHelpers();
      saveState();
      resetProblemFilters();
      renderAll();
      showToast('Demo Data Restored', 'Sample community problems and helpers have been reset.');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    loadState();
    renderAll();
    initForms();
    initInteractions();
  });
})();
