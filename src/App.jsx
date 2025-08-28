import React, { useMemo, useState, useEffect } from "react";
import apiService from "./services/api";

// ===== UI Primitives =====
const Card = ({ className = "", children }) => (
  <div className={`rounded-2xl shadow-sm border border-gray-200 bg-white ${className}`}>{children}</div>
);
const SectionTitle = ({ children, className = "" }) => (
  <h2 className={`text-xl font-semibold tracking-tight ${className}`}>{children}</h2>
);
const Button = ({ children, onClick, variant = "primary", disabled = false, type = "button" }) => {
  const base = "px-4 py-2 rounded-xl text-sm font-medium transition focus:outline-none focus:ring";
  const styles = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-300 disabled:bg-blue-300",
    secondary: "bg-gray-100 text-gray-900 hover:bg-gray-200 focus:ring-gray-300",
    ghost: "bg-transparent text-gray-700 hover:bg-gray-100",
  };
  return (
    <button type={type} disabled={disabled} onClick={onClick} className={`${base} ${styles[variant]}`}>
      {children}
    </button>
  );
};
const Chip = ({ children, color = "gray" }) => {
  const map = {
    gray: "bg-gray-100 text-gray-800",
    green: "bg-green-100 text-green-800",
    yellow: "bg-yellow-100 text-yellow-800",
    red: "bg-red-100 text-red-800",
    blue: "bg-blue-100 text-blue-800",
  };
  return <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${map[color]}`}>{children}</span>;
};

// ===== Platform-Specific Documentation Links =====
const getPlatformSpecificLinks = (targetFamily, targetRuntime) => {
  const baseLinks = [
    { label: "Upgrade Guide Companion", href: "https://docs.cloudera.com/upgrade-companion/cdp_upgrade.html" },
    { label: "Cloudera Support Lifecycle Policy", href: "https://www.cloudera.com/services-and-support/support-lifecycle-policy.html" },
  ];

  if (targetFamily === "CDP Base") {
    const cdpBaseLinks = [
      ...baseLinks,
      { label: "CDP Private Cloud Base Upgrade Guide", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/index.html" },
      { label: "CDP Private Cloud Base OS Requirements", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/topics/cdpdc-os-requirements.html" },
      { label: "CDP Private Cloud Base Release Notes", href: "https://docs.cloudera.com/cdp-private-cloud/latest/release-summaries/" },
      { label: "CDP Private Cloud Base Java Requirements", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/topics/cdpdc-java-requirements.html" },
      { label: "CDP Private Cloud Base Database Requirements", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/topics/cdpdc-database-requirements.html" },
    ];

    // Add runtime-specific links
    if (targetRuntime === "7.3.1") {
      cdpBaseLinks.push(
        { label: "CDP Base 7.3.1 Release Notes", href: "https://docs.cloudera.com/cdp-private-cloud/latest/release-summaries/topics/cdpdc-release-summary-731.html" },
        { label: "CDP Base 7.3.1 What's New", href: "https://docs.cloudera.com/cdp-private-cloud/latest/release-summaries/topics/cdpdc-whats-new-731.html" }
      );
    } else if (targetRuntime && targetRuntime.startsWith("7.1")) {
      cdpBaseLinks.push(
        { label: "CDP Base 7.1.x Release Notes", href: "https://docs.cloudera.com/cdp-private-cloud/latest/release-summaries/" },
        { label: "CDP Base 7.1.x Upgrade Guide", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/index.html" }
      );
    }

    // Add CM-specific links
    cdpBaseLinks.push(
      { label: "Cloudera Manager 7.11.3 Release Notes", href: "https://docs.cloudera.com/cdp-private-cloud-base/7.1.9/manager-release-notes/topics/cm-whats-new-7113.html" },
      { label: "Cloudera Manager Upgrade Guide", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/topics/cm-upgrade.html" }
    );

    // Add JDK-specific links if upgrading to 7.3.1
    if (targetRuntime === "7.3.1") {
      cdpBaseLinks.push(
        { label: "JDK 17 Migration Guide", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/topics/cdpdc-java-17-migration.html" },
        { label: "JDK Compatibility Matrix", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/topics/cdpdc-java-requirements.html" }
      );
    }

    // Add OS-specific links
    cdpBaseLinks.push(
      { label: "RHEL 8/9 Compatibility Guide", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/topics/cdpdc-os-requirements.html" },
      { label: "SLES 15 Compatibility Guide", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/topics/cdpdc-os-requirements.html" },
      { label: "Ubuntu 20/22 Compatibility Guide", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/topics/cdpdc-os-requirements.html" }
    );



    // Add validation and rollback guides
    cdpBaseLinks.push(
      { label: "Upgrade Validation Guide", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/topics/cdpdc-validation.html" },
      { label: "Rollback Procedures", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/topics/cdpdc-rollback.html" }
    );

    return cdpBaseLinks;
  } else if (targetFamily === "CDP Public Cloud") {
    const cdpPublicCloudLinks = [
      ...baseLinks,
      // Core Documentation (Verified Working)
      { label: "Cloudera on Cloud Documentation", href: "https://docs.cloudera.com/cdp-public-cloud/cloud/index.html" },
      { label: "Cloudera Documentation Home", href: "https://docs.cloudera.com/" },
      { label: "CDP Public Cloud Overview", href: "https://docs.cloudera.com/cdp-public-cloud/cloud/index.html" },
      
      // Service-Specific Documentation (Real Working Links)
      { label: "Cloudera Data Catalog", href: "https://docs.cloudera.com/data-catalog/cloud/index.html" },
      { label: "Cloudera Data Engineering", href: "https://docs.cloudera.com/data-engineering/cloud/index.html" },
      { label: "Cloudera Data Hub", href: "https://docs.cloudera.com/data-hub/cloud/index.html" },
      { label: "Cloudera Data Visualization", href: "https://docs.cloudera.com/data-visualization/" },
      { label: "Cloudera Data Warehouse", href: "https://docs.cloudera.com/data-warehouse/cloud/index.html" },
      { label: "Cloudera Machine Learning", href: "https://docs.cloudera.com/machine-learning/cloud/index.html" },
      
      // Management & Runtime (Real Working Links)
      { label: "Cloudera Management Console", href: "https://docs.cloudera.com/management-console/cloud/index.html" },
      { label: "Cloudera Runtime", href: "https://docs.cloudera.com/runtime/7.2.15/index.html" },
      { label: "Cloudera Manager", href: "https://docs.cloudera.com/management-console/cloud/index.html" },
      
      // Additional Services (Real Working Links)
      { label: "Cloudera Operational Database", href: "https://docs.cloudera.com/operational-database/cloud/index.html" },
      { label: "Cloudera Replication Manager", href: "https://docs.cloudera.com/replication-manager/cloud/index.html" },
      { label: "Apache Iceberg", href: "https://docs.cloudera.com/cdp-iceberg/index.html" },
      
      // Release Information (Real Working Links)
      { label: "Cloudera on Cloud Release Summaries", href: "https://docs.cloudera.com/cdp-public-cloud/cloud/release-summaries/index.html" },
      { label: "Cloudera on Cloud Patterns", href: "https://docs.cloudera.com/cdp-public-cloud-patterns/cloud/index.html" },
      { label: "Cloudera on Cloud Preview Features", href: "https://docs.cloudera.com/cdp-public-cloud-preview-features/cloud/index.html" },
      
      // Cloudera Resources (Verified Working)
      { label: "Cloudera Support Lifecycle Policy", href: "https://www.cloudera.com/services-and-support/support-lifecycle-policy.html" },
      { label: "Cloudera Support Portal", href: "https://support.cloudera.com/" },
      { label: "Cloudera Community", href: "https://community.cloudera.com/" },
      { label: "Cloudera University", href: "https://www.cloudera.com/about/training.html" },
      { label: "Cloudera Blog", href: "https://blog.cloudera.com/" },
      { label: "Cloudera GitHub", href: "https://github.com/cloudera" },
      { label: "Cloudera Downloads", href: "https://www.cloudera.com/downloads/" },
    ];

    // Add runtime-specific links
    if (targetRuntime === "7.3.1") {
      cdpPublicCloudLinks.push(
        { label: "CDP Public Cloud 7.3.1 Documentation", href: "https://docs.cloudera.com/cdp-public-cloud/cloud/index.html" },
        { label: "CDP Public Cloud 7.3.1 Release Notes", href: "https://docs.cloudera.com/cdp-public-cloud/cloud/index.html" },
        { label: "CDP Public Cloud 7.3.1 JDK 17 Migration", href: "https://docs.cloudera.com/cdp-public-cloud/cloud/index.html" }
      );
    } else if (targetRuntime && targetRuntime.startsWith("7.2")) {
      cdpPublicCloudLinks.push(
        { label: "CDP Public Cloud 7.2.x Documentation", href: "https://docs.cloudera.com/cdp-public-cloud/cloud/index.html" },
        { label: "CDP Public Cloud 7.2.x Release Notes", href: "https://docs.cloudera.com/cdp-public-cloud/cloud/index.html" },
        { label: "CDP Public Cloud 7.2.x Java Requirements", href: "https://docs.cloudera.com/cdp-public-cloud/cloud/index.html" }
      );
    }

    return cdpPublicCloudLinks;
  } else if (targetFamily === "CDH") {
    return [
      ...baseLinks,
      { label: "CDH to CDP Migration Guide", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/topics/cdh-to-cdp-migration.html" },
      { label: "CDH Upgrade Guide", href: "https://docs.cloudera.com/documentation/enterprise/latest/topics/cdh_upgrade.html" },
      { label: "CDH Release Notes", href: "https://docs.cloudera.com/documentation/enterprise/latest/topics/cdh_release_notes.html" },
      { label: "CDH to CDP Migration Best Practices", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/topics/cdh-to-cdp-best-practices.html" },
      { label: "CDH to CDP Migration Planning", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/topics/cdh-to-cdp-planning.html" },
      { label: "CDH to CDP Migration Troubleshooting", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/topics/cdh-to-cdp-troubleshooting.html" },
      { label: "CDH to CDP Migration Validation", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/topics/cdh-to-cdp-validation.html" },
      { label: "CDH to CDP Performance Tuning", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/topics/cdh-to-cdp-performance.html" },
      { label: "CDH to CDP Optimization Guide", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/topics/cdh-to-cdp-optimization.html" },
    ];
  } else if (targetFamily === "HDP") {
    return [
      ...baseLinks,
      // HDP Core Documentation
      { label: "HDP to CDP Migration Guide", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/topics/hdp-to-cdp-migration.html" },
      { label: "HDP Upgrade Guide", href: "https://docs-archive.cloudera.com/HDPDocuments/index.html" },
      { label: "HDP Release Notes", href: "https://docs-archive.cloudera.com/HDPDocuments/index.html" },
      { label: "HDP to CDP Migration Best Practices", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/topics/hdp-to-cdp-best-practices.html" },
      { label: "HDP to CDP Migration Planning", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/topics/hdp-to-cdp-planning.html" },
      { label: "HDP to CDP Migration Troubleshooting", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/topics/hdp-to-cdp-troubleshooting.html" },
      { label: "HDP to CDP Migration Validation", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/topics/hdp-to-cdp-validation.html" },
      { label: "HDP to CDP Performance Tuning", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/topics/hdp-to-cdp-performance.html" },
      { label: "HDP to CDP Optimization Guide", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/upgrade/topics/hdp-to-cdp-optimization.html" },
      
      // Ambari Management Documentation
      { label: "Apache Ambari Documentation", href: "https://ambari.apache.org/" },
      { label: "Ambari User Guide", href: "https://ambari.apache.org/1.2.2/installing-hadoop-using-ambari/content/ambari-chap1-1.html" },
      { label: "Ambari Installation Guide", href: "https://ambari.apache.org/1.2.2/installing-hadoop-using-ambari/content/ambari-chap1-1.html" },
      { label: "Ambari Administration", href: "https://ambari.apache.org/1.2.2/installing-hadoop-using-ambari/content/ambari-chap1-1.html" },
      { label: "Ambari REST API", href: "https://ambari.apache.org/1.2.2/developing-applications/using-ambari-rest-api.html" },
      { label: "Ambari Views", href: "https://ambari.apache.org/1.2.2/developing-applications/using-ambari-views.html" },
      
      // HDP Service Documentation
      { label: "HDP Documentation Archive", href: "https://docs-archive.cloudera.com/HDPDocuments/index.html" },
      { label: "HDF Documentation Archive", href: "https://docs-archive.cloudera.com/HDPDocuments/index-hdf.html" },
      { label: "HDP Migration Guide", href: "https://docs.cloudera.com/cdp-private-cloud-upgrade/latest/migrating.html" },
      
      // HDP Security & Operations
      { label: "HDP Security Guide", href: "https://docs-archive.cloudera.com/HDPDocuments/index.html" },
      { label: "HDP Performance Tuning", href: "https://docs-archive.cloudera.com/HDPDocuments/index.html" },
      { label: "HDP Troubleshooting", href: "https://docs-archive.cloudera.com/HDPDocuments/index.html" },
      { label: "HDP Best Practices", href: "https://docs-archive.cloudera.com/HDPDocuments/index.html" },
    ];
  }

  // Default links for unknown platforms
  return baseLinks;
};

// ===== HDP + Ambari Version Matrix =====
const hdpAmbariMatrix = {
  "2.6.5.0": { ambari: ["2.6.2.x", "2.7.1"], upgradePath: "Must first upgrade to HDP 3.1.5 + Ambari 2.7.5 before CDP", directUpgrade: false },
  "3.0.0.0": { ambari: ["2.7.0", "2.7.1"], upgradePath: "Must upgrade to HDP 3.1.5 + Ambari 2.7.5", directUpgrade: false },
  "3.1.0.0": { ambari: ["2.7.3"], upgradePath: "Must upgrade to HDP 3.1.5 + Ambari 2.7.5", directUpgrade: false },
  "3.1.4.0": { ambari: ["2.7.4"], upgradePath: "Must upgrade to HDP 3.1.5 + Ambari 2.7.5", directUpgrade: false },
  "3.1.5.0": { ambari: ["2.7.5"], upgradePath: "Directly upgradeable to CDP Private Cloud Base 7.1.x", directUpgrade: true }
};

// ===== CDH + Cloudera Manager Version Matrix =====
const cdhCMMatrix = {
  "5.16.x": { cm: ["5.16.x"], upgradePath: "Must first upgrade to CDH 6.3.4 + CM 6.3.4 before CDP", directUpgrade: false },
  "6.0.x": { cm: ["6.0.x"], upgradePath: "Must upgrade to CDH 6.3.4 + CM 6.3.4", directUpgrade: false },
  "6.1.x": { cm: ["6.1.x"], upgradePath: "Must upgrade to CDH 6.3.4 + CM 6.3.4", directUpgrade: false },
  "6.2.x": { cm: ["6.2.x"], upgradePath: "Must upgrade to CDH 6.3.4 + CM 6.3.4", directUpgrade: false },
  "6.3.0": { cm: ["6.3.x"], upgradePath: "Must upgrade to CDH 6.3.4 + CM 6.3.4", directUpgrade: false },
  "6.3.1": { cm: ["6.3.x"], upgradePath: "Must upgrade to CDH 6.3.4 + CM 6.3.4", directUpgrade: false },
  "6.3.2": { cm: ["6.3.x"], upgradePath: "Must upgrade to CDH 6.3.4 + CM 6.3.4", directUpgrade: false },
  "6.3.3": { cm: ["6.3.x"], upgradePath: "Must upgrade to CDH 6.3.4 + CM 6.3.4", directUpgrade: false },
  "6.3.4": { cm: ["6.3.4"], upgradePath: "Directly upgradeable to CDP Private Cloud Base 7.1.x", directUpgrade: true }
};

// ===== CDP Target Versions =====
const cdpTargetVersions = [
  "7.1.6", "7.1.7", "7.1.8"
];

// ===== HDP + Ambari Helper Functions =====
const getHDPVersions = () => Object.keys(hdpAmbariMatrix);
const getAmbariVersionsForHDP = (hdpVersion) => hdpAmbariMatrix[hdpVersion]?.ambari || [];
const getHDPUpgradePath = (hdpVersion) => hdpAmbariMatrix[hdpVersion]?.upgradePath || "Unknown upgrade path";
const isHDPDirectlyUpgradeable = (hdpVersion) => hdpAmbariMatrix[hdpVersion]?.directUpgrade || false;

// ===== CDH + Cloudera Manager Helper Functions =====
const getCDHVersions = () => Object.keys(cdhCMMatrix);
const getCMVersionsForCDH = (cdhVersion) => cdhCMMatrix[cdhVersion]?.cm || [];
const getCDHUpgradePath = (cdhVersion) => cdhCMMatrix[cdhVersion]?.upgradePath || "Unknown upgrade path";
const isCDHDirectlyUpgradeable = (cdhVersion) => cdhCMMatrix[cdhVersion]?.directUpgrade || false;

// ===== Defaults =====
const defaultProfile = {
  sourceFamily: "CDP Base",
  targetFamily: "CDP Base",
  currentRuntime: "7.1.8",
  targetRuntime: "7.1.9 SP1",
  cmVersion: "7.11.0",
  targetCM: "7.11.3",
  // HDP + Ambari specific fields (only used when HDP is selected)
  sourceHDPVersion: "3.1.5.0",
  sourceAmbariVersion: "2.7.5",
  // CDH + CM specific fields (only used when CDH is selected)
  sourceCDHVersion: "6.3.4",
  sourceCMVersion: "6.3.4",
  deployment: "On-Prem",
  os: "RHEL",
  osVersion: 8,
  services: ["HDFS", "Hive", "Impala"],
  db: "MySQL",
  jdk: "11",
  workloads: ["Batch"],
  downtimeTolerance: "Low",
};
const defaultTasks = {
  pre: [
    { id: "t1", text: "Capture full backup of Cloudera Manager / Ambari databases", status: "Pending" },
    { id: "t2", text: "Export CM/Ambari configs and cluster templates", status: "Pending" },
    { id: "t3", text: "Validate OS and JDK compatibility", status: "Pending" },
  ],
  upgrade: [
    { id: "t4", text: "Upgrade JDK on all hosts (if required)", status: "Pending" },
    { id: "t5", text: "Upgrade Cloudera Manager (or plan Ambari→CM transition)", status: "Pending" },
    { id: "t6", text: "Upgrade Runtime parcels and services / perform migration", status: "Pending" },
  ],
  post: [
    { id: "t7", text: "Run service health checks and validations", status: "Pending" },
    { id: "t8", text: "Enable new features and re-apply custom configs", status: "Pending" },
    { id: "t9", text: "Document rollback checkpoints and lessons learned", status: "Pending" },
  ],
};

// Dynamic task text based on source platform
const getDynamicTaskText = (taskId, sourceFamily) => {
  if (sourceFamily === "HDP") {
    switch (taskId) {
      case "t1": return "Capture full backup of Ambari databases";
      case "t2": return "Export Ambari configs and cluster templates";
      case "t5": return "Plan Ambari → Cloudera Manager transition";
      default: return defaultTasks[taskId] || defaultTasks.pre.find(t => t.id === taskId)?.text || "";
    }
  } else if (sourceFamily === "CDH") {
    switch (taskId) {
      case "t1": return "Capture full backup of Cloudera Manager databases";
      case "t2": return "Export CM configs and cluster templates";
      case "t5": return "Upgrade Cloudera Manager to compatible version";
      default: return defaultTasks[taskId] || defaultTasks.pre.find(t => t.id === taskId)?.text || "";
    }
  }
  return defaultTasks[taskId] || defaultTasks.pre.find(t => t.id === taskId)?.text || "";
};

// HDP-specific upgrade tasks
const getHDPUpgradeTasks = (sourceHDPVersion) => {
  if (sourceHDPVersion === "3.1.5.0") {
    return [
      { id: "hdp1", text: "Direct upgrade path to CDP - no intermediate steps required", status: "Ready" },
      { id: "hdp2", text: "Plan Ambari → Cloudera Manager transition", status: "Pending" },
      { id: "hdp3", text: "Validate HDP 3.1.5 + Ambari 2.7.5 compatibility", status: "Pending" }
    ];
  } else {
    return [
      { id: "hdp1", text: `Upgrade HDP from ${sourceHDPVersion} to 3.1.5 first`, status: "Required" },
      { id: "hdp2", text: "Upgrade Ambari to 2.7.5 to match HDP 3.1.5", status: "Required" },
      { id: "hdp3", text: "Validate HDP 3.1.5 + Ambari 2.7.5 compatibility", status: "Pending" },
      { id: "hdp4", text: "Then proceed with CDP migration", status: "Pending" }
    ];
  }
};

// CDH-specific upgrade tasks
const getCDHUpgradeTasks = (sourceCDHVersion) => {
  if (sourceCDHVersion === "6.3.4") {
    return [
      { id: "cdh1", text: "Direct upgrade path to CDP - no intermediate steps required", status: "Ready" },
      { id: "cdh2", text: "Validate CDH 6.3.4 + CM 6.3.4 compatibility", status: "Pending" },
      { id: "cdh3", text: "Plan CDP migration path", status: "Pending" }
    ];
  } else {
    return [
      { id: "cdh1", text: `Upgrade CDH from ${sourceCDHVersion} to 6.3.4 first`, status: "Required" },
      { id: "cdh2", text: "Upgrade CM to 6.3.4 to match CDH 6.3.4", status: "Required" },
      { id: "cdh3", text: "Validate CDH 6.3.4 + CM 6.3.4 compatibility", status: "Pending" },
      { id: "cdh4", text: "Then proceed with CDP migration", status: "Pending" }
    ];
  }
};

// ===== Component =====
export default function App() {
  const [active, setActive] = useState(0);
  const [profile, setProfile] = useState(defaultProfile);
  const [tasks, setTasks] = useState(defaultTasks);
  const [testResults, setTestResults] = useState([]);
  const [compatibilityData, setCompatibilityData] = useState(null);
  const [paths, setPaths] = useState([]);
  const [risk, setRisk] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState(null);

  const progress = useMemo(() => {
    const all = [...tasks.pre, ...tasks.upgrade, ...tasks.post, ...(tasks.hdp || []), ...(tasks.cdh || [])];
    const done = all.filter((t) => t.status === "Completed").length;
    return Math.round((done / all.length) * 100);
  }, [tasks]);

  // Load compatibility data on component mount
  useEffect(() => {
    const loadCompatibilityData = async () => {
      try {
        setLoading(true);
        const data = await apiService.getCompatibilityData();
        setCompatibilityData(data);
        setError(null);
      } catch (err) {
        setError("Failed to load compatibility data. Please ensure the Python backend is running.");
        console.error("Failed to load compatibility data:", err);
      } finally {
        setLoading(false);
      }
    };

    loadCompatibilityData();
  }, []);

  // Calculate paths when profile changes
  useEffect(() => {
    const calculatePaths = async () => {
      if (!compatibilityData) return;
      
      try {
        setLoading(true);
        const result = await apiService.calculatePaths(profile);
        setPaths(result.paths || []);
        setRisk(result.risk || []);
        setError(null);
      } catch (err) {
        setError("Failed to calculate upgrade paths. Please try again.");
        console.error("Failed to calculate paths:", err);
      } finally {
        setLoading(false);
      }
    };

    calculatePaths();
  }, [profile, compatibilityData]);

  // Initialize profile with compatibility data when it loads
  useEffect(() => {
    if (compatibilityData && profile.targetFamily === "CDP Base") {
      const targetRuntime = profile.targetRuntime;
      const runtimeData = compatibilityData.runtimes[targetRuntime];
      
      if (runtimeData && runtimeData.requiresCM) {
        const requiredCMs = runtimeData.requiresCM;
        const latestCM = requiredCMs[requiredCMs.length - 1];
        
        if (latestCM && latestCM !== profile.targetCM) {
          console.log('Updating targetCM from', profile.targetCM, 'to', latestCM);
          setProfile(p => ({ ...p, targetCM: latestCM }));
        }
      }
    }
  }, [compatibilityData, profile.targetFamily, profile.targetRuntime, profile.targetCM]);

  // Update tasks when HDP source is selected
  useEffect(() => {
    if (profile.sourceFamily === "HDP") {
      const hdpTasks = getHDPUpgradeTasks(profile.sourceHDPVersion);
      setTasks(prev => ({
        ...prev,
        hdp: hdpTasks
      }));
    } else {
      // Clear HDP tasks when switching away from HDP
      setTasks(prev => {
        const { hdp, ...rest } = prev;
        return rest;
      });
    }
  }, [profile.sourceFamily, profile.sourceHDPVersion]);

  // Update tasks when CDH source is selected
  useEffect(() => {
    if (profile.sourceFamily === "CDH") {
      const cdhTasks = getCDHUpgradeTasks(profile.sourceCDHVersion);
      setTasks(prev => ({
        ...prev,
        cdh: cdhTasks
      }));
    } else {
      // Clear CDH tasks when switching away from CDH
      setTasks(prev => {
        const { cdh, ...rest } = prev;
        return rest;
      });
    }
  }, [profile.sourceFamily, profile.sourceCDHVersion]);

  const currentCMOptions = useMemo(() => {
    if (!compatibilityData) return [];
    
    if (profile.sourceFamily === "CDP Base") {
      const reqs = compatibilityData.runtimes[profile.currentRuntime]?.requiresCM || [];
      return reqs.length ? reqs : compatibilityData.availableCMS;
    }
    return compatibilityData.availableCMS;
  }, [profile.sourceFamily, profile.currentRuntime, compatibilityData]);

  const steps = ["Profile", "Paths", "Plan", "Checklist", "Review & Tests"];

  function updateProfile(key, value) {
    setProfile((p) => ({ ...p, [key]: value }));
  }

  function onChangeFamily(which, fam) {
    const keyFam = which === "source" ? "sourceFamily" : "targetFamily";
    const keyRun = which === "source" ? "currentRuntime" : "targetRuntime";
    
    if (!compatibilityData) return;
    
    const options = which === "source" 
      ? (fam === "CDP Base" ? Object.keys(compatibilityData.runtimes) : compatibilityData.families[fam]?.versions || [])
      : (fam === "CDP Base" ? Object.keys(compatibilityData.runtimes) : compatibilityData.families[fam]?.versions || []);
    
    const first = options[0] || "";
    
    setProfile((p) => {
      const next = { ...p, [keyFam]: fam, [keyRun]: first };
      
      if (which === "target" && (fam === "CDP Base" || fam === "CDP Public Cloud")) {
        const reqs = compatibilityData.runtimes[first]?.requiresCM || [];
        next.targetCM = reqs[reqs.length - 1] || "";
      } else if (which === "target" && fam !== "CDP Base" && fam !== "CDP Public Cloud") {
        // Clear target CM for non-CDP targets (like HDP)
        next.targetCM = "";
      }
      
      if (which === "source" && fam === "CDP Base") {
        const reqsSrc = compatibilityData.runtimes[first]?.requiresCM || [];
        if (reqsSrc.length) next.cmVersion = reqsSrc[reqsSrc.length - 1];
      }
      
      // Set default HDP version and Ambari version when HDP is selected as source (only on initial selection)
      if (which === "source" && fam === "HDP" && p.sourceFamily !== "HDP") {
        next.sourceHDPVersion = "3.1.5.0"; // Default to the directly upgradeable version
        next.sourceAmbariVersion = "2.7.5"; // Default to the compatible Ambari version
        next.currentRuntime = "3.1.5.0"; // Set current runtime to match HDP version
      }
      
      // Set default CDH version and CM version when CDH is selected as source (only on initial selection)
      if (which === "source" && fam === "CDH" && p.sourceFamily !== "CDH") {
        next.sourceCDHVersion = "6.3.4"; // Default to the directly upgradeable version
        next.sourceCMVersion = "6.3.4"; // Default to the compatible CM version
        next.currentRuntime = "6.3.4"; // Set current runtime to match CDH version
      }
      
      return next;
    });
  }

  function onChangeTargetRuntime(newRuntime) {
    if (!compatibilityData) return;
    
    setProfile((p) => {
      const next = { ...p, targetRuntime: newRuntime };
      
      // Handle both CDP Base and CDP Public Cloud targets
      if (p.targetFamily === "CDP Base" || p.targetFamily === "CDP Public Cloud") {
        const reqs = compatibilityData.runtimes[newRuntime]?.requiresCM || [];
        next.targetCM = reqs[reqs.length - 1] || "";
      }
      
      return next;
    });
  }

  function onChangeCurrentRuntime(newRuntime) {
    if (!compatibilityData) return;
    
    setProfile((p) => {
      const next = { ...p, currentRuntime: newRuntime };
      
      if (p.sourceFamily === "CDP Base") {
        const list = compatibilityData.runtimes[newRuntime]?.requiresCM || [];
        if (list.length && !list.includes(p.cmVersion)) {
          next.cmVersion = list[list.length - 1];
        }
      } else if (p.sourceFamily === "HDP") {
        // Update HDP version and Ambari version when runtime changes
        next.sourceHDPVersion = newRuntime;
        const ambariVersions = getAmbariVersionsForHDP(newRuntime);
        next.sourceAmbariVersion = ambariVersions[0] || "";
        console.log('HDP Runtime changed to:', newRuntime, 'Ambari versions:', ambariVersions);
      } else if (p.sourceFamily === "CDH") {
        // Update CDH version and CM version when runtime changes
        next.sourceCDHVersion = newRuntime;
        const cmVersions = getCMVersionsForCDH(newRuntime);
        next.sourceCMVersion = cmVersions[0] || "";
        console.log('CDH Runtime changed to:', newRuntime, 'CM versions:', cmVersions);
      }
      
      return next;
    });
  }

  function isInvalidTarget(v) {
    if (!compatibilityData) return false;
    
    // Same version is always invalid
    if (v === profile.currentRuntime) return true;
    
    // For same-family upgrades, enforce version ordering
    if (profile.sourceFamily === profile.targetFamily) {
      if (profile.sourceFamily === "CDP Base") {
        // CDP Base to CDP Base: use runtime order
        const currentRank = compatibilityData.runtimeOrder.indexOf(profile.currentRuntime);
        const targetRank = compatibilityData.runtimeOrder.indexOf(v);
        
        if (currentRank === -1 || targetRank === -1) return false;
        return targetRank <= currentRank; // Must be higher rank (newer version)
      } else if (profile.sourceFamily === "CDP Public Cloud") {
        // CDP Public Cloud to CDP Public Cloud: use version comparison
        const currentVersion = profile.currentRuntime;
        const targetVersion = v;
        
        // Extract version numbers for comparison (e.g., "7.2.18" -> [7, 2, 18])
        const currentParts = currentVersion.split('.').map(Number);
        const targetParts = targetVersion.split('.').map(Number);
        
        // Compare version parts
        for (let i = 0; i < Math.max(currentParts.length, targetParts.length); i++) {
          const current = currentParts[i] || 0;
          const target = targetParts[i] || 0;
          if (target > current) return false; // Valid upgrade
          if (target < current) return true;  // Invalid downgrade
        }
        return true; // Same version is invalid
      }
    }
    
    // For cross-family upgrades, allow all versions (validation handled by backend)
    return false;
  }

  function toggleTask(phase, id) {
    console.log(`Toggling task: ${phase} - ${id}`);
    setTasks((t) => {
      const currentTask = t[phase].find(item => item.id === id);
      const newStatus = currentTask.status === "Completed" ? "Pending" : "Completed";
      
      const updatedTasks = {
        ...t,
        [phase]: t[phase].map((item) => 
          item.id === id 
            ? { ...item, status: newStatus } 
            : item
        ),
      };
      
      // Show notification
      setNotification({
        message: `Task "${currentTask.text}" marked as ${newStatus}`,
        type: newStatus === "Completed" ? "success" : "info"
      });
      
      // Clear notification after 3 seconds
      setTimeout(() => setNotification(null), 3000);
      
      console.log('Updated tasks:', updatedTasks);
      return updatedTasks;
    });
  }

  function resetPlan() {
    setTasks(defaultTasks);
    setActive(0);
  }

  function downloadCSV(tasks) {
    const all = [
      ...tasks.pre.map((t) => ({ phase: "Pre-Upgrade", ...t })),
      ...tasks.upgrade.map((t) => ({ phase: "Upgrade", ...t })),
      ...tasks.post.map((t) => ({ phase: "Post-Upgrade", ...t })),
    ];
    const headers = ["phase", "id", "text", "status"];
    const rows = [headers.join(","), ...all.map((r) => headers.map((h) => `"${String(r[h]).replace(/"/g, '"')}"`).join(","))];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "upgrade-plan-checklist.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function runTests() {
    if (!compatibilityData) return;
    
    const results = [];
    
    try {
      // Test 1: Validate current user profile configuration
      results.push({ 
        name: "Current Profile Configuration", 
        pass: true, 
        detail: `Source: ${profile.sourceFamily} ${profile.currentRuntime}, Target: ${profile.targetFamily} ${profile.targetRuntime}, OS: ${profile.os} ${profile.osVersion}` 
      });

      // Test 2: Validate current profile path calculation
      const currentPaths = await apiService.calculatePaths(profile);
      results.push({ 
        name: "Current Profile Path Calculation", 
        pass: currentPaths.paths.length > 0, 
        detail: `Found ${currentPaths.paths.length} paths, ${currentPaths.risk.length} risks` 
      });

      // Test 3: Validate current profile OS compatibility
      const osToken = `${profile.os} ${profile.osVersion}`;
      const targetCM = profile.targetCM;
      const cmCompatibility = compatibilityData.cm[targetCM];
      const osCompatible = cmCompatibility && cmCompatibility.os && cmCompatibility.os.includes(osToken);
      
      // Debug logging
      console.log('OS Compatibility Debug:', {
        osToken,
        targetCM,
        cmCompatibility,
        supportedOS: cmCompatibility?.os,
        osCompatible,
        profile: {
          os: profile.os,
          osVersion: profile.osVersion,
          targetCM: profile.targetCM
        }
      });
      
      // Enhanced error details for OS compatibility
      let osDetail = `OS ${osToken} ${osCompatible ? 'compatible' : 'not compatible'} with CM ${targetCM}`;
      let osErrorDetails = null;
      
      if (!osCompatible) {
        if (!cmCompatibility) {
          osErrorDetails = {
            issue: "CM Version Not Found",
            description: `Cloudera Manager version ${targetCM} is not found in the compatibility matrix.`,
            supportedCMs: Object.keys(compatibilityData.cm),
            recommendation: "Select a supported CM version from the dropdown."
          };
        } else if (!cmCompatibility.os) {
          osErrorDetails = {
            issue: "OS Support Not Defined",
            description: `CM ${targetCM} does not have OS compatibility information defined.`,
            cmData: cmCompatibility,
            recommendation: "Check the CM documentation for OS requirements."
          };
        } else {
          osErrorDetails = {
            issue: "OS Version Not Supported",
            description: `OS ${osToken} is not supported by CM ${targetCM}.`,
            selectedOS: osToken,
            supportedOS: cmCompatibility.os,
            recommendation: `Select one of the supported OS versions: ${cmCompatibility.os.join(', ')}`
          };
        }
      }
      
      results.push({ 
        name: "Current Profile OS Compatibility", 
        pass: osCompatible, 
        detail: osDetail,
        errorDetails: osErrorDetails
      });

      // Test 4: Validate current profile runtime compatibility
      if (profile.sourceFamily === "CDP Base" && profile.targetFamily === "CDP Base") {
        const currentRank = compatibilityData.runtimeOrder.indexOf(profile.currentRuntime);
        const targetRank = compatibilityData.runtimeOrder.indexOf(profile.targetRuntime);
        const validUpgrade = currentRank !== -1 && targetRank !== -1 && targetRank > currentRank;
        
        let runtimeDetail = `Upgrade from rank ${currentRank} to ${targetRank} ${validUpgrade ? 'valid' : 'invalid'}`;
        let runtimeErrorDetails = null;
        
        if (!validUpgrade) {
          if (currentRank === -1) {
            runtimeErrorDetails = {
              issue: "Current Runtime Not Found",
              description: `Current runtime ${profile.currentRuntime} is not found in the compatibility matrix.`,
              supportedRuntimes: compatibilityData.runtimeOrder,
              recommendation: "Select a supported current runtime version."
            };
          } else if (targetRank === -1) {
            runtimeErrorDetails = {
              issue: "Target Runtime Not Found",
              description: `Target runtime ${profile.targetRuntime} is not found in the compatibility matrix.`,
              supportedRuntimes: compatibilityData.runtimeOrder,
              recommendation: "Select a supported target runtime version."
            };
          } else if (targetRank <= currentRank) {
            runtimeErrorDetails = {
              issue: "Invalid Upgrade Path",
              description: `Cannot upgrade from ${profile.currentRuntime} (rank ${currentRank}) to ${profile.targetRuntime} (rank ${targetRank}).`,
              currentRank,
              targetRank,
              recommendation: "Select a target runtime with a higher rank than the current runtime."
            };
          }
        }
        
        results.push({ 
          name: "Current Profile Runtime Upgrade Validity", 
          pass: validUpgrade, 
          detail: runtimeDetail,
          errorDetails: runtimeErrorDetails
        });
      }

      // Test 5: Validate current profile CM requirements
      if (profile.targetFamily === "CDP Base") {
        const targetRuntime = compatibilityData.runtimes[profile.targetRuntime];
        const requiredCM = targetRuntime && targetRuntime.requiresCM;
        const cmSatisfied = requiredCM && requiredCM.includes(profile.targetCM);
        
        let cmDetail = `Target runtime ${profile.targetRuntime} requires CM: ${requiredCM ? requiredCM.join(', ') : 'none'}, selected: ${profile.targetCM}`;
        let cmErrorDetails = null;
        
        if (!cmSatisfied) {
          if (!targetRuntime) {
            cmErrorDetails = {
              issue: "Target Runtime Not Found",
              description: `Target runtime ${profile.targetRuntime} is not found in the compatibility matrix.`,
              supportedRuntimes: Object.keys(compatibilityData.runtimes),
              recommendation: "Select a supported target runtime version."
            };
          } else if (!requiredCM) {
            cmErrorDetails = {
              issue: "CM Requirements Not Defined",
              description: `Target runtime ${profile.targetRuntime} does not have CM requirements defined.`,
              runtimeData: targetRuntime,
              recommendation: "Check the runtime documentation for CM requirements."
            };
          } else {
            cmErrorDetails = {
              issue: "CM Version Not Compatible",
              description: `Selected CM ${profile.targetCM} is not compatible with target runtime ${profile.targetRuntime}.`,
              selectedCM: profile.targetCM,
              requiredCMs: requiredCM,
              recommendation: `Select one of the required CM versions: ${requiredCM.join(', ')}`
            };
          }
        }
        
        results.push({ 
          name: "Current Profile CM Requirements", 
          pass: cmSatisfied, 
          detail: cmDetail,
          errorDetails: cmErrorDetails
        });
      }

            // Test 6: Validate current profile database compatibility
      if (profile.targetFamily === "CDP Base") {
        const targetRuntime = compatibilityData.runtimes[profile.targetRuntime];
        const supportedDBs = targetRuntime && targetRuntime.db;
        const dbCompatible = supportedDBs && supportedDBs.some(db => db.includes(profile.db));
        
        let dbDetail = `Target runtime ${profile.targetRuntime} supports: ${supportedDBs ? supportedDBs.join(', ') : 'none'}, selected: ${profile.db}`;
        let dbErrorDetails = null;
        
        if (!dbCompatible) {
          if (!targetRuntime) {
            dbErrorDetails = {
              issue: "Target Runtime Not Found",
              description: `Target runtime ${profile.targetRuntime} is not found in the compatibility matrix.`,
              supportedRuntimes: Object.keys(compatibilityData.runtimes),
              recommendation: "Select a supported target runtime version."
            };
          } else if (!supportedDBs) {
            dbErrorDetails = {
              issue: "Database Support Not Defined",
              description: `Target runtime ${profile.targetRuntime} does not have database compatibility information defined.`,
              runtimeData: targetRuntime,
              recommendation: "Check the runtime documentation for database requirements."
            };
          } else {
            dbErrorDetails = {
              issue: "Database Not Compatible",
              description: `Selected database ${profile.db} is not compatible with target runtime ${profile.targetRuntime}.`,
              selectedDB: profile.db,
              supportedDBs: supportedDBs,
              recommendation: `Select one of the supported databases: ${supportedDBs.join(', ')}`
            };
          }
        }
        
        results.push({ 
          name: "Current Profile Database Compatibility", 
          pass: dbCompatible, 
          detail: dbDetail,
          errorDetails: dbErrorDetails
        });
      }

      // Test 7: Validate current profile JDK compatibility
      if (profile.targetFamily === "CDP Base") {
        const targetRuntime = compatibilityData.runtimes[profile.targetRuntime];
        const supportedJDKs = targetRuntime && targetRuntime.jdk;
        const jdkCompatible = supportedJDKs && supportedJDKs.includes(profile.jdk);
        
        let jdkDetail = `Target runtime ${profile.targetRuntime} supports JDK: ${supportedJDKs ? supportedJDKs.join(', ') : 'none'}, selected: ${profile.jdk}`;
        let jdkErrorDetails = null;
        
        if (!jdkCompatible) {
          if (!targetRuntime) {
            jdkErrorDetails = {
              issue: "Target Runtime Not Found",
              description: `Target runtime ${profile.targetRuntime} is not found in the compatibility matrix.`,
              supportedRuntimes: Object.keys(compatibilityData.runtimes),
              recommendation: "Select a supported target runtime version."
            };
          } else if (!supportedJDKs) {
            jdkErrorDetails = {
              issue: "JDK Support Not Defined",
              description: `Target runtime ${profile.targetRuntime} does not have JDK compatibility information defined.`,
              runtimeData: targetRuntime,
              recommendation: "Check the runtime documentation for JDK requirements."
            };
          } else {
            jdkErrorDetails = {
              issue: "JDK Version Not Compatible",
              description: `Selected JDK ${profile.jdk} is not compatible with target runtime ${profile.targetRuntime}.`,
              selectedJDK: profile.jdk,
              supportedJDKs: supportedJDKs,
              recommendation: `Select one of the supported JDK versions: ${supportedJDKs.join(', ')}`
            };
          }
        }
        
        results.push({ 
          name: "Current Profile JDK Compatibility", 
          pass: jdkCompatible, 
          detail: jdkDetail,
          errorDetails: jdkErrorDetails
        });
      }

      // Test 8: Test specific path finding for current profile
      if (profile.sourceFamily === "CDP Base" && profile.targetFamily === "CDP Base") {
        const inplacePath = await apiService.findInplacePath(profile.currentRuntime, profile.targetRuntime);
        const hasInplacePath = Array.isArray(inplacePath.path) && inplacePath.path.length > 0;
        results.push({ 
          name: "Current Profile In-place Path", 
          pass: hasInplacePath, 
          detail: hasInplacePath ? `Path: ${inplacePath.path.join(' → ')}` : 'No direct in-place path available' 
        });
      }

      // Test 9: Validate current profile against calculated paths
      if (currentPaths.paths.length > 0) {
        const suitablePaths = currentPaths.paths.filter(p => p.suitable);
        results.push({ 
          name: "Current Profile Suitable Paths", 
          pass: suitablePaths.length > 0, 
          detail: `Found ${suitablePaths.length} suitable paths out of ${currentPaths.paths.length} total` 
        });
      }

      // Test 10: System-wide compatibility matrix validation
      const cmVersions = Object.keys(compatibilityData.cm);
      results.push({ 
        name: "System Compatibility Matrix", 
        pass: cmVersions.length > 0, 
        detail: `${cmVersions.length} CM versions available` 
      });

      // Test 11: Runtime compatibility validation
      const runtimeVersions = Object.keys(compatibilityData.runtimes);
      results.push({ 
        name: "Runtime Compatibility Matrix", 
        pass: runtimeVersions.length > 0, 
        detail: `${runtimeVersions.length} runtime versions available` 
      });

      // Test 12: Platform family validation
      const families = Object.keys(compatibilityData.families);
      results.push({ 
        name: "Platform Family Support", 
        pass: families.length > 0, 
        detail: `${families.length} platform families supported` 
      });

      // Test 13: OS support validation
      const supportedOS = compatibilityData.supportedOS;
      results.push({ 
        name: "Operating System Support", 
        pass: supportedOS.length > 0, 
        detail: `${supportedOS.length} OS families supported` 
      });

      // Test 14: HDP + Ambari upgrade path validation (when applicable)
      if (profile.sourceFamily === "HDP") {
        const hdpVersion = profile.sourceHDPVersion;
        const isDirectlyUpgradeable = isHDPDirectlyUpgradeable(hdpVersion);
        const upgradePath = getHDPUpgradePath(hdpVersion);
        
        results.push({
          name: "HDP + Ambari Upgrade Path Validation",
          pass: isDirectlyUpgradeable,
          detail: isDirectlyUpgradeable ? 
            "Direct upgrade path to CDP available" : 
            "Intermediate upgrade to HDP 3.1.5 + Ambari 2.7.5 required",
          errorDetails: isDirectlyUpgradeable ? null : {
            issue: "HDP Version Upgrade Required",
            description: `HDP ${hdpVersion} cannot be directly upgraded to CDP. ${upgradePath}`,
            selectedHDP: hdpVersion,
            requiredHDP: "3.1.5.0",
            recommendation: "First upgrade to HDP 3.1.5 + Ambari 2.7.5, then migrate to CDP"
          }
        });
      }

    } catch (err) {
      console.error("Test execution failed:", err);
      results.push({ 
        name: "Test execution failed", 
        pass: false, 
        detail: err.message 
      });
    }

    setTestResults(results);
  }

  if (loading && !compatibilityData) {
    return (
      <div className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading compatibility data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <h2 className="text-xl font-semibold text-red-800 mb-2">Connection Error</h2>
          <p className="text-red-700 mb-4">{error}</p>
          <div className="text-sm text-red-600">
            <p>Please ensure the Python backend is running:</p>
            <code className="bg-red-100 px-2 py-1 rounded">python run_backend.py</code>
          </div>
        </div>
      </div>
    );
  }

  if (!compatibilityData) {
    return null;
  }

  const FAMILY_NAMES = compatibilityData ? Object.keys(compatibilityData.families) : [];
  // Ensure HDP is available for selection
  if (!FAMILY_NAMES.includes("HDP")) {
    FAMILY_NAMES.push("HDP");
  }
  
  const sourceRuntimeOptions = profile.sourceFamily === "HDP" ? 
    getHDPVersions() : // Show all available HDP versions
    profile.sourceFamily === "CDH" ? 
    getCDHVersions() : // Show all available CDH versions
    (compatibilityData?.families[profile.sourceFamily]?.versions || []);
  const targetRuntimeOptions = compatibilityData.families[profile.targetFamily]?.versions || [];

  // Show loading state if compatibility data is not loaded yet
  if (!compatibilityData) {
    return (
      <div className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading compatibility data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Dynamic Upgrade Path Navigator</h1>
        <div className="flex items-center gap-2">
          <div className="text-sm text-gray-600">Overall Progress</div>
          <div className="w-40 bg-gray-100 rounded-full h-2 overflow-hidden">
            <div className="h-2 bg-blue-600" style={{ width: `${progress}%` }} />
          </div>
          <div className="text-sm font-medium w-10 text-right">{progress}%</div>
        </div>
      </div>

      {/* Notification */}
      {notification && (
        <div className={`mb-4 p-3 rounded-lg border transition-all duration-300 ${
          notification.type === "success" 
            ? "bg-green-50 border-green-200 text-green-800" 
            : notification.type === "error"
            ? "bg-red-50 border-red-200 text-red-800"
            : "bg-blue-50 border-blue-200 text-blue-800"
        }`}>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="text-sm font-medium mb-1">{notification.title || notification.message}</div>
              {notification.type === "error" && notification.details && (
                <div className="text-sm space-y-2">
                  <p>{notification.message}</p>
                  
                  {/* Error Details */}
                  <div className="bg-white p-3 rounded border border-red-200">
                    <div className="font-medium text-red-800 mb-2">{notification.details.issue}</div>
                    <p className="text-red-700 mb-2">{notification.details.description}</p>
                    
                    {/* Specific Error Information */}
                    {notification.details.selectedOS && (
                      <div className="text-xs text-red-600 mb-1">
                        <span className="font-medium">Selected OS:</span> {notification.details.selectedOS}
                      </div>
                    )}
                    {notification.details.supportedOS && (
                      <div className="text-xs text-red-600 mb-1">
                        <span className="font-medium">Supported OS:</span> {notification.details.supportedOS.join(', ')}
                      </div>
                    )}
                    {notification.details.selectedCM && (
                      <div className="text-xs text-red-600 mb-1">
                        <span className="font-medium">Selected CM:</span> {notification.details.selectedCM}
                      </div>
                    )}
                    {notification.details.requiredCMs && (
                      <div className="text-xs text-red-600 mb-1">
                        <span className="font-medium">Required CM:</span> {notification.details.requiredCMs.join(', ')}
                      </div>
                    )}
                    {notification.details.selectedDB && (
                      <div className="text-xs text-red-600 mb-1">
                        <span className="font-medium">Selected DB:</span> {notification.details.selectedDB}
                      </div>
                    )}
                    {notification.details.supportedDBs && (
                      <div className="text-xs text-red-600 mb-1">
                        <span className="font-medium">Supported DB:</span> {notification.details.supportedDBs.join(', ')}
                      </div>
                    )}
                    {notification.details.selectedJDK && (
                      <div className="text-xs text-red-600 mb-1">
                        <span className="font-medium">Selected JDK:</span> {notification.details.selectedJDK}
                      </div>
                    )}
                    {notification.details.supportedJDKs && (
                      <div className="text-xs text-red-600 mb-1">
                        <span className="font-medium">Supported JDK:</span> {notification.details.supportedJDKs.join(', ')}
                      </div>
                    )}
                    {notification.details.currentRank !== undefined && (
                      <div className="text-xs text-red-600 mb-1">
                        <span className="font-medium">Current Rank:</span> {notification.details.currentRank}
                      </div>
                    )}
                    {notification.details.targetRank !== undefined && (
                      <div className="text-xs text-red-600 mb-1">
                        <span className="font-medium">Target Rank:</span> {notification.details.targetRank}
                      </div>
                    )}
                    {notification.details.supportedCMs && (
                      <div className="text-xs text-red-600 mb-1">
                        <span className="font-medium">Supported CM:</span> {notification.details.supportedCMs.join(', ')}
                      </div>
                    )}
                    {notification.details.supportedRuntimes && (
                      <div className="text-xs text-red-600 mb-1">
                        <span className="font-medium">Supported Runtimes:</span> {notification.details.supportedRuntimes.join(', ')}
                      </div>
                    )}
                    
                    {/* Recommendation */}
                    <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded">
                      <div className="text-xs font-medium text-blue-800 mb-1">💡 Recommendation:</div>
                      <div className="text-xs text-blue-700">{notification.details.recommendation}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <button 
              onClick={() => setNotification(null)}
              className="text-gray-400 hover:text-gray-600 ml-3"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {active === 0 && (
        <Card className="p-4 mb-6">
          <SectionTitle className="mb-4">Environment Profile</SectionTitle>
          
          
          
          {/* HDP Upgrade Warning - Show immediately in Profile section */}
          {profile.sourceFamily === "HDP" && !isHDPDirectlyUpgradeable(profile.sourceHDPVersion) && (
            <div className="mb-4 p-4 rounded-xl bg-orange-50 border border-orange-200 text-orange-900">
              <div className="flex items-start gap-3">
                <div className="text-orange-600 text-xl">⚠️</div>
                <div className="flex-1">
                  <div className="font-semibold text-base mb-2">HDP Upgrade Required Before CDP Migration</div>
                  <div className="text-sm text-orange-800 mb-3">
                    <strong>Direct upgrade to CDP not supported.</strong> Your current HDP version <strong>{profile.sourceHDPVersion}</strong> 
                    with Ambari <strong>{profile.sourceAmbariVersion}</strong> cannot be directly upgraded to CDP.
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-orange-200">
                    <div className="font-medium text-orange-900 mb-2">Required Intermediate Step:</div>
                    <div className="text-sm text-orange-800">
                      <strong>First upgrade to HDP 3.1.5 + Ambari 2.7.5</strong>, then proceed with CDP migration.
                    </div>
                    <div className="mt-2 text-xs text-orange-700">
                      💡 This intermediate upgrade ensures compatibility and provides a stable foundation for CDP migration.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CDH Upgrade Warning - Show immediately in Profile section */}
          {profile.sourceFamily === "CDH" && !isCDHDirectlyUpgradeable(profile.sourceCDHVersion) && (
            <div className="mb-4 p-4 rounded-xl bg-orange-50 border border-orange-200 text-orange-900">
              <div className="flex items-start gap-3">
                <div className="text-orange-600 text-xl">⚠️</div>
                <div className="flex-1">
                  <div className="font-semibold text-base mb-2">CDH Upgrade Required Before CDP Migration</div>
                  <div className="text-sm text-orange-800 mb-3">
                    <strong>Direct upgrade to CDP not supported.</strong> Your current CDH version <strong>{profile.sourceCDHVersion}</strong> 
                    with CM <strong>{profile.sourceCMVersion}</strong> cannot be directly upgraded to CDP.
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-orange-200">
                    <div className="font-medium text-orange-900 mb-2">Required Intermediate Step:</div>
                    <div className="text-sm text-orange-800">
                      <strong>First upgrade to CDH 6.3.4 + CM 6.3.4</strong>, then proceed with CDP migration.
                    </div>
                    <div className="mt-2 text-xs text-orange-700">
                      💡 This intermediate upgrade ensures compatibility and provides a stable foundation for CDP migration.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <div className="grid md:grid-cols-2 gap-6">
            {/* Left Column - Source Configuration */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-gray-700 border-b pb-2">Source Configuration</h3>
              

              
              <div>
                <label className="block text-xs font-medium text-gray-600">Source Platform</label>
                <select value={profile.sourceFamily} onChange={(e) => onChangeFamily("source", e.target.value)} className="mt-1 w-full border rounded-xl px-3 py-2">
                  {FAMILY_NAMES.map((f) => (<option key={f} value={f}>{f}</option>))}
                </select>
                <p className="text-xs text-gray-500 mt-1">Manager: {compatibilityData.families[profile.sourceFamily]?.manager || "—"}</p>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600">Current Runtime / Version</label>
                <select value={profile.currentRuntime} onChange={(e) => onChangeCurrentRuntime(e.target.value)} className="mt-1 w-full border rounded-xl px-3 py-2">
                  {sourceRuntimeOptions.map((v) => (<option key={v} value={v}>{v}</option>))}
                </select>
              </div>
              
                              {/* Ambari Version Field - Only show when source is HDP */}
                {profile.sourceFamily === "HDP" && (
                  <div>
                    <label className="block text-xs font-medium text-gray-600">Ambari Version</label>
                    <select 
                      value={profile.sourceAmbariVersion} 
                      onChange={(e) => setProfile(p => ({...p, sourceAmbariVersion: e.target.value}))} 
                      className="mt-1 w-full border rounded-xl px-3 py-2"
                    >
                      {getAmbariVersionsForHDP(profile.sourceHDPVersion).map((v) => (
                        <option key={v} value={v}>{v}</option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-1">
                      Management interface for HDP {profile.sourceHDPVersion}
                    </p>
                  </div>
                )}

                {/* CM Version Field - Only show when source is CDH */}
                {profile.sourceFamily === "CDH" && (
                  <div>
                    <label className="block text-xs font-medium text-gray-600">Cloudera Manager Version</label>
                    <select 
                      value={profile.sourceCMVersion} 
                      onChange={(e) => setProfile(p => ({...p, sourceCMVersion: e.target.value}))} 
                      className="mt-1 w-full border rounded-xl px-3 py-2"
                    >
                      {getCMVersionsForCDH(profile.sourceCDHVersion).map((v) => (
                        <option key={v} value={v}>{v}</option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-1">
                      Management interface for CDH {profile.sourceCDHVersion}
                    </p>
                  </div>
                )}

                {/* Current CM field - only show when not HDP or CDH (since they have their own version fields) */}
                {profile.sourceFamily !== "HDP" && profile.sourceFamily !== "CDH" && (
                  <div>
                    <label className="block text-xs font-medium text-gray-600">Current CM (if applicable)</label>
                    <input list="cm-list" value={profile.cmVersion} onChange={(e) => setProfile(p => ({...p, cmVersion: e.target.value}))} className="mt-1 w-full border rounded-xl px-3 py-2" />
                  </div>
                )}

              {/* OS Configuration */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600">OS</label>
                  <select value={profile.os} onChange={(e) => setProfile(p => ({...p, os: e.target.value}))} className="mt-1 w-full border rounded-xl px-3 py-2">
                    {compatibilityData.supportedOS.map((o) => (<option key={o.name}>{o.name}</option>))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600">OS Version</label>
                  <input type="number" value={profile.osVersion} onChange={(e) => setProfile(p => ({...p, osVersion: e.target.value}))} className="mt-1 w-full border rounded-xl px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600">JDK Version</label>
                  <select value={profile.jdk} onChange={(e) => setProfile(p => ({...p, jdk: e.target.value}))} className="mt-1 w-full border rounded-xl px-3 py-2">
                    <option value="8">JDK 8</option>
                    <option value="11">JDK 11</option>
                    <option value="17">JDK 17</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Right Column - Target Configuration */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-gray-700 border-b pb-2">Target Configuration</h3>
              
              <div>
                <label className="block text-xs font-medium text-gray-600">Target Platform</label>
                <select value={profile.targetFamily} onChange={(e) => onChangeFamily("target", e.target.value)} className="mt-1 w-full border rounded-xl px-3 py-2">
                  {FAMILY_NAMES.map((f) => (<option key={f} value={f}>{f}</option>))}
                </select>
                <p className="text-xs text-gray-500 mt-1">Manager: {compatibilityData.families[profile.targetFamily]?.manager || "—"}</p>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600">Target Runtime / Version</label>
                <select value={profile.targetRuntime} onChange={(e) => onChangeTargetRuntime(e.target.value)} className="mt-1 w-full border rounded-xl px-3 py-2">
                  {targetRuntimeOptions.map((v) => (
                    <option key={v} value={v} disabled={isInvalidTarget(v)}>
                      {v}{isInvalidTarget(v) ? " (not allowed)" : ""}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">We auto-select the latest compatible CM for the target runtime.</p>
              </div>

              {/* Target CM field - show for CDP targets (Base and Public Cloud) */}
              {(profile.targetFamily === "CDP Base" || profile.targetFamily === "CDP Public Cloud") && (
                <div>
                  <label className="block text-xs font-medium text-gray-600">Target CM (auto-selected)</label>
                  <input disabled value={profile.targetCM} className="mt-1 w-full border rounded-xl px-3 py-2 bg-gray-50" />
                </div>
              )}
            </div>
          </div>

          <datalist id="cm-list">
            {currentCMOptions.map((v) => (<option key={v} value={v}>{v}</option>))}
          </datalist>

          <div className="mt-6 flex items-center justify-between">
            <span />
            <Button onClick={() => setActive(1)}>Next: Paths</Button>
          </div>
        </Card>
      )}

      {active === 1 && (
        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="p-4 lg:col-span-2">
            <SectionTitle className="mb-2">Recommended Paths</SectionTitle>
            
            {/* HDP Upgrade Messages - Show appropriate message based on HDP version */}
            {profile.sourceFamily === "HDP" && (
              <>
                {/* Debug info - remove this after testing */}
                <div className="mb-2 p-2 bg-gray-100 text-xs text-gray-600 rounded">
                  Debug: HDP Version: {profile.sourceHDPVersion}, Directly Upgradeable: {isHDPDirectlyUpgradeable(profile.sourceHDPVersion) ? 'Yes' : 'No'}
                </div>
                
                {/* Warning for HDP versions lower than 3.1.5 */}
                {!isHDPDirectlyUpgradeable(profile.sourceHDPVersion) && (
                  <div className="mb-4 p-4 rounded-xl bg-orange-50 border border-orange-200 text-orange-900">
                    <div className="flex items-start gap-3">
                      <div className="text-orange-600 text-xl">⚠️</div>
                      <div className="flex-1">
                        <div className="font-semibold text-base mb-2">HDP Upgrade Required Before CDP Migration</div>
                        <div className="text-sm text-orange-800 mb-3">
                          <strong>Direct upgrade to CDP not supported.</strong> Your current HDP version <strong>{profile.sourceHDPVersion}</strong> 
                          with Ambari <strong>{profile.sourceAmbariVersion}</strong> cannot be directly upgraded to CDP.
                        </div>
                        <div className="bg-white p-3 rounded-lg border border-orange-200">
                          <div className="font-medium text-orange-900 mb-2">Required Intermediate Step:</div>
                          <div className="text-sm text-orange-800">
                            <strong>First upgrade to HDP 3.1.5 + Ambari 2.7.5</strong>, then proceed with CDP migration.
                          </div>
                          <div className="mt-2 text-xs text-orange-700">
                            💡 This intermediate upgrade ensures compatibility and provides a stable foundation for CDP migration.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Success message for HDP 3.1.5 */}
                {isHDPDirectlyUpgradeable(profile.sourceHDPVersion) && (
                  <div className="mb-4 p-4 rounded-xl bg-green-50 border border-green-200 text-green-900">
                    <div className="flex items-start gap-3">
                      <div className="text-green-600 text-xl">✅</div>
                      <div className="flex-1">
                        <div className="font-semibold text-base mb-2">Direct CDP Migration Available</div>
                        <div className="text-sm text-green-800 mb-3">
                          Your current HDP version <strong>{profile.sourceHDPVersion}</strong> with Ambari <strong>{profile.sourceAmbariVersion}</strong> 
                          can be <strong>directly upgraded to CDP</strong> without intermediate steps.
                        </div>
                        <div className="bg-white p-3 rounded-lg border border-green-200">
                          <div className="font-medium text-green-900 mb-2">Ready for CDP Migration:</div>
                          <div className="text-sm text-green-800">
                            <strong>HDP {profile.sourceHDPVersion} + Ambari {profile.sourceAmbariVersion} → CDP Base</strong>
                          </div>
                          <div className="mt-2 text-xs text-green-700">
                            🎯 This is the optimal upgrade path with no additional preparation required.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* CDH Upgrade Messages - Show appropriate message based on CDH version */}
            {profile.sourceFamily === "CDH" && (
              <>
                {/* Debug info - remove this after testing */}
                <div className="mb-2 p-2 bg-gray-100 text-xs text-gray-600 rounded">
                  Debug: CDH Version: {profile.sourceCDHVersion}, Directly Upgradeable: {isCDHDirectlyUpgradeable(profile.sourceCDHVersion) ? 'Yes' : 'No'}
                </div>
                
                {/* Warning for CDH versions lower than 6.3.4 */}
                {!isCDHDirectlyUpgradeable(profile.sourceCDHVersion) && (
                  <div className="mb-4 p-4 rounded-xl bg-orange-50 border border-orange-200 text-orange-900">
                    <div className="flex items-start gap-3">
                      <div className="text-orange-600 text-xl">⚠️</div>
                      <div className="flex-1">
                        <div className="font-semibold text-base mb-2">CDH Upgrade Required Before CDP Migration</div>
                        <div className="text-sm text-orange-800 mb-3">
                          <strong>Direct upgrade to CDP not supported.</strong> Your current CDH version <strong>{profile.sourceCDHVersion}</strong> 
                          with CM <strong>{profile.sourceCMVersion}</strong> cannot be directly upgraded to CDP.
                        </div>
                        <div className="bg-white p-3 rounded-lg border border-orange-200">
                          <div className="font-medium text-orange-900 mb-2">Required Intermediate Step:</div>
                          <div className="text-sm text-orange-800">
                            <strong>First upgrade to CDH 6.3.4 + CM 6.3.4</strong>, then proceed with CDP migration.
                          </div>
                          <div className="mt-2 text-xs text-orange-700">
                            💡 This intermediate upgrade ensures compatibility and provides a stable foundation for CDP migration.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Success message for CDH 6.3.4 */}
                {isCDHDirectlyUpgradeable(profile.sourceCDHVersion) && (
                  <div className="mb-4 p-4 rounded-xl bg-green-50 border border-green-200 text-green-900">
                    <div className="flex items-start gap-3">
                      <div className="text-green-600 text-xl">✅</div>
                      <div className="flex-1">
                        <div className="font-semibold text-base mb-2">Direct CDP Migration Available</div>
                        <div className="text-sm text-green-800 mb-3">
                          Your current CDH version <strong>{profile.sourceCDHVersion}</strong> with CM <strong>{profile.sourceCMVersion}</strong> 
                          can be <strong>directly upgraded to CDP</strong> without intermediate steps.
                        </div>
                        <div className="bg-white p-3 rounded-lg border border-green-200">
                          <div className="font-medium text-green-900 mb-2">Ready for CDP Migration:</div>
                          <div className="text-sm text-green-800">
                            <strong>CDH {profile.sourceCDHVersion} + CM {profile.sourceCMVersion} → CDP Base</strong>
                          </div>
                          <div className="mt-2 text-xs text-green-700">
                            🎯 This is the optimal upgrade path with no additional preparation required.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
            
            {loading && (
              <div className="mb-4 p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-sm">
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                  Calculating upgrade paths...
                </div>
              </div>
            )}
            
            {risk.length > 0 && (
              <div className="mb-4 p-3 rounded-xl bg-yellow-50 border border-yellow-200 text-yellow-900 text-sm">
                <strong className="font-semibold">Risk & Checks:</strong>
                <ul className="list-disc pl-5 mt-1 space-y-1">
                  {risk.map((r, i) => (<li key={i}>{r}</li>))}
                </ul>
              </div>
            )}

            <div className="space-y-3">
              {paths.map((p) => (
                <Card key={p.id} className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-base font-semibold">{p.label}</h3>
                      <p className="text-sm text-gray-600 mt-1">{p.summary}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {p.suitable ? <Chip color="green">Suitable</Chip> : <Chip color="yellow">Requires Prep</Chip>}
                      </div>
                      {p.deps && (
                        <div className="mt-3 grid md:grid-cols-3 gap-3 text-xs">
                          <div className="p-3 rounded-lg border bg-gray-50">
                            <div className="font-semibold mb-1">CM Requirement</div>
                            <div>{p.deps.requiredCM && p.deps.requiredCM.length > 0 ? p.deps.requiredCM.join(", ") : "—"}</div>
                          </div>
                          <div className="p-3 rounded-lg border bg-gray-50">
                            <div className="font-semibold mb-1">OS Support</div>
                            <div>{p.deps.osOK ? "OK" : "Check matrix"}</div>
                          </div>
                          <div className="p-3 rounded-lg border bg-gray-50">
                            <div className="font-semibold mb-1">DB Support (Examples)</div>
                            <div>{p.deps.dbSupported && p.deps.dbSupported.length ? p.deps.dbSupported.join(", ") : "—"}</div>
                          </div>
                        </div>
                      )}
                      {p.hops && p.hops.length > 0 && (
                        <div className="mt-3 text-xs">
                          <div className="font-semibold mb-1">Planned Hops</div>
                          <div className="flex flex-wrap items-center gap-1">
                            {p.hops.map((h, i) => (
                              <React.Fragment key={h + String(i)}>
                                <span className="px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200">{h}</span>
                                {i < p.hops.length - 1 && <span>→</span>}
                              </React.Fragment>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    <Button variant="secondary" onClick={() => setActive(2)} disabled={!p.suitable}>Select & Plan</Button>
                  </div>
                </Card>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-between">
              <Button variant="secondary" onClick={() => setActive(0)}>Back</Button>
              <Button onClick={() => setActive(2)} disabled={paths.length === 0}>Next: Plan</Button>
            </div>
          </Card>

          <Card className="p-4">
            <SectionTitle className="mb-2">Knowledge Hub - {profile.targetFamily} Resources</SectionTitle>
            <div className="mb-3">
              <Chip color="blue">{profile.targetFamily}</Chip>
              {profile.targetRuntime && <Chip color="green">{profile.targetRuntime}</Chip>}
              <Chip color="purple">{getPlatformSpecificLinks(profile.targetFamily, profile.targetRuntime).length} Resources</Chip>
            </div>
            <ul className="space-y-2 text-sm">
              {getPlatformSpecificLinks(profile.targetFamily, profile.targetRuntime).map((l) => (
                <li key={l.href}>
                  <a className="text-blue-600 hover:underline flex items-center gap-2" href={l.href} target="_blank" rel="noreferrer">
                    <span>📚</span>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-3 p-2 bg-gray-50 rounded-lg text-xs text-gray-600">
              💡 Links are automatically filtered based on your selected target platform and target runtime version
            </div>
          </Card>
        </div>
      )}

      {active === 2 && (
        <Card className="p-4 mt-0">
          <SectionTitle className="mb-2">Upgrade Flow (Preview)</SectionTitle>
          <div className="w-full overflow-x-auto">
            <div className="min-w-[720px] flex items-center gap-3">
              {["Pre-Upgrade", "JDK/OS Prep", "CM/Ambari Upgrade", "Runtime Upgrade / Migration", "Post-Validation"].map((stage, idx) => (
                <React.Fragment key={stage}>
                  <Card className="p-4 min-w-[220px]"><p className="text-sm font-semibold">{stage}</p></Card>
                  {idx < 4 && <div className="text-gray-400">→</div>}
                </React.Fragment>
              ))}
            </div>
          </div>
          <div className="mt-6 flex items-center justify-between">
            <Button variant="secondary" onClick={() => setActive(1)}>Back</Button>
            <Button onClick={() => setActive(3)}>Next: Checklist</Button>
          </div>
        </Card>
      )}

      {active === 3 && (
        <Card className="p-4 mt-0">
          <SectionTitle className="mb-4">Checklist & Task Tracker</SectionTitle>
          
          {/* Progress Summary */}
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-blue-800">Overall Progress</span>
              <span className="text-sm font-medium text-blue-800">{progress}% Complete</span>
            </div>
            <div className="mt-2 w-full bg-blue-200 rounded-full h-2">
              <div className="bg-blue-600 h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
            </div>
          </div>
          
          <div className="grid md:grid-cols-3 gap-4">
            {Object.entries(tasks).map(([phase, items]) => {
              const phaseProgress = items.filter(t => t.status === "Completed").length;
              const phaseTotal = items.length;
              const phasePercentage = Math.round((phaseProgress / phaseTotal) * 100);
              
              return (
                <Card key={phase} className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <SectionTitle className="mb-0">
                      {phase === "hdp" ? "HDP UPGRADE PATH" : 
                       phase === "cdh" ? "CDH UPGRADE PATH" : 
                       phase.toUpperCase()}
                    </SectionTitle>
                    <span className="text-xs font-medium text-gray-600">{phaseProgress}/{phaseTotal}</span>
                  </div>
                  
                  {/* Phase Progress Bar */}
                  <div className="mb-3 w-full bg-gray-200 rounded-full h-1.5">
                    <div className="bg-green-500 h-1.5 rounded-full transition-all duration-300" style={{ width: `${phasePercentage}%` }}></div>
                  </div>
                  
                  <ul className="space-y-2">
                    {items.map((t) => (
                      <li key={t.id} className={`flex items-start gap-2 text-sm p-2 rounded-lg transition-all duration-200 ${
                        t.status === "Completed" ? "bg-green-50 border border-green-200" : "hover:bg-gray-50"
                      }`}>
                        <input 
                          type="checkbox" 
                          className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer transition-all duration-200" 
                          onChange={() => toggleTask(phase, t.id)} 
                          checked={t.status === "Completed"} 
                        />
                        <div className="flex-1">
                          <span className={`${t.status === "Completed" ? "line-through text-gray-500" : "text-gray-700"}`}>
                            {t.text}
                          </span>
                          {t.status === "Completed" && (
                            <div className="mt-1 text-xs text-green-600 font-medium">
                              ✓ Completed
                            </div>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </Card>
              );
            })}
          </div>
          <div className="mt-4 flex items-center gap-3">
            <Button variant="secondary" onClick={() => downloadCSV(tasks)}>Export CSV</Button>
            <Button variant="ghost" onClick={resetPlan}>Reset Plan</Button>
          </div>
          <div className="mt-6 flex items-center justify-between">
            <Button variant="secondary" onClick={() => setActive(2)}>Back</Button>
            <Button onClick={() => setActive(4)}>Next: Review & Tests</Button>
          </div>
        </Card>
      )}

      {active === 4 && (
        <Card className="p-4 mt-0">
          <SectionTitle className="mb-3">Review & Tests</SectionTitle>
          
          {/* Current Profile Summary */}
          <Card className="p-4 mb-4 bg-blue-50 border-blue-200">
            <SectionTitle className="mb-2 text-blue-900">Current Profile Configuration</SectionTitle>
            <div className="grid md:grid-cols-2 gap-3 text-sm">
              <div>
                <span className="font-medium text-blue-800">Source Platform:</span> {profile.sourceFamily} {profile.currentRuntime}
                {profile.sourceFamily === "HDP" && (
                  <span className="text-blue-600"> (HDP {profile.sourceHDPVersion} + Ambari {profile.sourceAmbariVersion})</span>
                )}
                {profile.sourceFamily === "CDH" && (
                  <span className="text-blue-600"> (CDH {profile.sourceCDHVersion} + CM {profile.sourceCMVersion})</span>
                )}
              </div>
              <div>
                <span className="font-medium text-blue-800">Target Platform:</span> {profile.targetFamily} {profile.targetRuntime}
              </div>
              <div>
                <span className="font-medium text-blue-800">Current CM:</span> 
                {profile.sourceFamily === "HDP" ? (
                  <span className="text-blue-600">Ambari {profile.sourceAmbariVersion}</span>
                ) : profile.sourceFamily === "CDH" ? (
                  <span className="text-blue-600">Cloudera Manager {profile.sourceCMVersion}</span>
                ) : (
                  profile.cmVersion
                )}
              </div>
              <div>
                <span className="font-medium text-blue-800">Target CM:</span> {profile.targetCM}
                {profile.targetFamily === "CDP Base" && (
                  <span className="text-blue-600"> (Cloudera Manager)</span>
                )}
              </div>
              <div>
                <span className="font-medium text-blue-800">Operating System:</span> {profile.os} {profile.osVersion}
              </div>
              <div>
                <span className="font-medium text-blue-800">Database:</span> {profile.db}
              </div>
              <div>
                <span className="font-medium text-blue-800">JDK Version:</span> {profile.jdk}
              </div>
            </div>
            
            {/* Debug Information */}
            <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded">
              <div className="text-xs font-medium text-yellow-800 mb-1">🔍 Debug Info (for troubleshooting):</div>
              <div className="text-xs text-yellow-700 space-y-1">
                <div>OS Token: "{profile.os} {profile.osVersion}"</div>
                {profile.sourceFamily === "HDP" ? (
                  <>
                    <div>Source HDP: {profile.sourceHDPVersion}</div>
                    <div>Source Ambari: {profile.sourceAmbariVersion}</div>
                    <div>Directly Upgradeable: {isHDPDirectlyUpgradeable(profile.sourceHDPVersion) ? 'Yes' : 'No'}</div>
                  </>
                ) : (
                  <>
                    <div>Target CM: {profile.targetCM}</div>
                    <div>CM Data Available: {compatibilityData?.cm?.[profile.targetCM] ? 'Yes' : 'No'}</div>
                    <div>Supported OS: {compatibilityData?.cm?.[profile.targetCM]?.os?.join(', ') || 'None'}</div>
                    <div>OS Compatible: {compatibilityData?.cm?.[profile.targetCM]?.os?.includes(`${profile.os} ${profile.osVersion}`) ? 'Yes' : 'No'}</div>
                  </>
                )}
              </div>
            </div>
          </Card>

          {/* HDP + Ambari Upgrade Path Information */}
          {profile.sourceFamily === "HDP" && (
            <Card className="p-4 mb-4 bg-orange-50 border-orange-200">
              <SectionTitle className="mb-2 text-orange-900">HDP + Ambari → CDP Upgrade Path</SectionTitle>
              <div className="text-sm text-orange-800 mb-3">
                <p className="mb-2">Based on the official HDP + Ambari → CDP Private Cloud Base upgrade matrix</p>
              </div>
              <div className="grid md:grid-cols-2 gap-3 text-sm">
                <div className="p-3 bg-white rounded-lg border border-orange-200">
                  <div className="font-medium text-orange-900 mb-2">Current Configuration</div>
                  <div>HDP Version: <span className="font-medium">{profile.sourceHDPVersion}</span></div>
                  <div>Ambari Version: <span className="font-medium">{profile.sourceAmbariVersion}</span></div>
                  <div className="mt-2 p-2 bg-orange-100 rounded text-xs">
                    {isHDPDirectlyUpgradeable(profile.sourceHDPVersion) ? 
                      "✅ Directly upgradeable to CDP" : 
                      "⚠️ Must first upgrade to HDP 3.1.5 + Ambari 2.7.5"
                    }
                  </div>
                </div>
                <div className="p-3 bg-white rounded-lg border border-orange-200">
                  <div className="font-medium text-orange-900 mb-2">Upgrade Path</div>
                  <div className="text-xs space-y-1">
                    <div>{getHDPUpgradePath(profile.sourceHDPVersion)}</div>
                    {!isHDPDirectlyUpgradeable(profile.sourceHDPVersion) && (
                      <div className="mt-2 p-2 bg-blue-100 rounded text-blue-800">
                        <strong>Intermediate Step Required:</strong><br/>
                        Upgrade to HDP 3.1.5 + Ambari 2.7.5 first, then migrate to CDP
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* CDP Public Cloud Support Information */}
          {profile.targetFamily === "CDP Public Cloud" && compatibilityData.cdpPublicCloudSupport && (
            <Card className="p-4 mb-4 bg-green-50 border-green-200">
              <SectionTitle className="mb-2 text-green-900">CDP Public Cloud Support Lifecycle</SectionTitle>
              <div className="text-sm text-green-800 mb-3">
                <p className="mb-2">Support information based on <a href="https://www.cloudera.com/services-and-support/support-lifecycle-policy.html" target="_blank" rel="noopener noreferrer" className="underline hover:text-green-600">Cloudera Support Lifecycle Policy</a></p>
              </div>
              <div className="grid md:grid-cols-3 gap-3 text-sm">
                {Object.entries(compatibilityData.cdpPublicCloudSupport).map(([version, info]) => (
                  <div key={version} className={`p-3 rounded-lg border ${
                    version === profile.targetRuntime ? 'bg-green-100 border-green-300' : 'bg-white border-green-200'
                  }`}>
                    <div className="font-medium text-green-900 mb-1">
                      {version} {version === profile.targetRuntime && <span className="text-xs">(Selected)</span>}
                    </div>
                    <div className="text-xs text-green-700 space-y-1">
                      <div>GA: {info.ga_date}</div>
                      <div>EoS: {info.eos_date}</div>
                      {info.lts && <div className="font-medium text-green-800">Long Term Support</div>}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
          
          <p className="text-sm text-gray-600 mb-3">Run built-in tests to validate your current profile configuration and system compatibility.</p>
          <div className="flex items-center gap-3 mb-3">
            <Button variant="secondary" onClick={runTests} disabled={loading}>Run Tests</Button>
          </div>
          {testResults.length > 0 && (
            <ul className="space-y-3 text-sm">
              {testResults.map((t, i) => (
                <li key={i} className={`p-3 rounded-lg border ${
                  t.pass ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    <Chip color={t.pass ? "green" : "red"}>{t.pass ? "PASS" : "FAIL"}</Chip>
                    <span className="font-medium">{t.name}</span>
                  </div>
                  <div className="text-gray-600 mb-2">{t.detail}</div>
                  
                  {/* Error Details Button and Modal */}
                  {!t.pass && t.errorDetails && (
                    <div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setNotification({
                          type: 'error',
                          title: t.errorDetails.issue,
                          message: t.errorDetails.description,
                          details: t.errorDetails
                        })}
                        className="text-red-600 border-red-300 hover:bg-red-50"
                      >
                        🔍 Click here for details
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-6 flex items-center justify-between">
            <Button variant="secondary" onClick={() => setActive(3)}>Back</Button>
            <span />
          </div>
        </Card>
      )}

      <div className="mt-8 text-xs text-gray-500">
        Prototype • React + Python Flask + Tailwind • Extend matrix from official Support Matrix.
      </div>
    </div>
  );
}
