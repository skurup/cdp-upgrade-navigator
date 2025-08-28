from flask import Flask, jsonify, request
from flask_cors import CORS
import json

app = Flask(__name__)
CORS(app)

# ===== Compatibility Matrix =====
PUBLIC_CLOUD_VERSIONS = [
    "7.3.1",
    "7.2.18",
    "7.2.17",
    "7.2.16",
    "7.2.15",
    "7.2.12",
]

COMPAT = {
    "cm": {
        "7.10.0": {"os": ["RHEL 7", "RHEL 8", "SLES 12"], "python": ["3.7", "3.8"], "jdk": ["8", "11"]},
        "7.11.0": {"os": ["RHEL 7", "RHEL 8", "SLES 12", "Ubuntu 20"], "python": ["3.8"], "jdk": ["8", "11"]},
        "7.11.3": {"os": ["RHEL 7", "RHEL 8", "RHEL 9", "SLES 12", "SLES 15", "Ubuntu 20", "Oracle 8 UEK"], "python": ["3.8", "3.9"], "jdk": ["8", "11"], "notes": ["Base version - JDK 8 & 11 only"]},
        "7.11.3 CHF1+": {"os": ["RHEL 7", "RHEL 8", "RHEL 9", "SLES 12", "SLES 15", "Ubuntu 20", "Oracle 8 UEK"], "python": ["3.8", "3.9"], "jdk": ["8", "11", "17"], "notes": ["CHF1+ adds JDK 17 support (TCK certified)"]},
        "7.13.1": {"os": ["RHEL 8", "RHEL 9", "SLES 15", "Ubuntu 20", "Ubuntu 22", "Oracle 8 UEK"], "python": ["3.8", "3.9", "3.10"], "jdk": ["8", "11", "17"], "notes": ["SLES 12 not supported", "JDK 8, 11, 17 (TCK certified)"]},
    },
    "runtimes": {
        "7.1.7": {"requiresCM": ["7.10.0", "7.11.0"], "os": ["RHEL 7", "RHEL 8", "SLES 12"], "db": ["MySQL 5.7", "PostgreSQL 11"], "jdk": ["8", "11"], "notes": ["JDK 8, JDK 11 (TCK certified)"]},
        "7.1.7 SP2": {"requiresCM": ["7.10.0", "7.11.0"], "os": ["RHEL 7", "RHEL 8", "SLES 12"], "db": ["MySQL 5.7", "PostgreSQL 11"], "jdk": ["8", "11"], "notes": ["JDK 8, JDK 11 (TCK certified)"]},
        "7.1.7 SP3": {"requiresCM": ["7.10.0", "7.11.0", "7.11.3"], "os": ["RHEL 7", "RHEL 8", "RHEL 12"], "db": ["MySQL 5.7", "PostgreSQL 11"], "jdk": ["8", "11"], "notes": ["JDK 8, JDK 11 (TCK certified)"]},
        "7.1.8": {"requiresCM": ["7.11.0", "7.11.3"], "os": ["RHEL 7", "RHEL 8", "RHEL 12", "Ubuntu 20"], "db": ["MySQL 5.7", "MySQL 8", "PostgreSQL 11", "Oracle 19c"], "jdk": ["8", "11"], "notes": ["JDK 8, JDK 11 (TCK certified)"]},
        "7.1.9": {"requiresCM": ["7.11.3"], "os": ["RHEL 7", "RHEL 8", "RHEL 12", "SLES 15", "Ubuntu 20"], "db": ["MySQL 5.7", "MySQL 8", "PostgreSQL 11", "Oracle 19c"], "jdk": ["8", "11", "17"], "notes": ["Adds JDK 17 support alongside 8 & 11"]},
        "7.1.9 SP1": {"requiresCM": ["7.11.3"], "os": ["RHEL 7", "RHEL 8", "RHEL 9", "SLES 12", "SLES 15", "Ubuntu 20"], "db": ["MySQL 5.7", "MySQL 8", "PostgreSQL 11", "Oracle 19c"], "jdk": ["8", "11", "17"], "notes": ["Adds JDK 17 support alongside 8 & 11"]},
        "7.3.1": {"requiresCM": ["7.11.3", "7.11.3 CHF1+", "7.13.1"], "os": ["RHEL 8", "RHEL 9", "SLES 15", "Ubuntu 20", "Ubuntu 22"], "db": ["MySQL 8", "PostgreSQL 13", "Oracle 19c"], "jdk": ["8", "11", "17"], "notes": ["JDK 8, 11, 17 (TCK certified for Cloudera Base)"]},
        
        # CDP Public Cloud Runtime JDK Compatibility
        "7.2.15.11+": {"requiresCM": ["7.11.3"], "os": ["Cloud"], "db": ["Cloud"], "jdk": ["8", "11"], "notes": ["CDP Public Cloud - JDK 8 (default) or JDK 11 at cluster creation"]},
        "7.2.16.200+": {"requiresCM": ["7.11.3"], "os": ["Cloud"], "db": ["Cloud"], "jdk": ["8", "11"], "notes": ["CDP Public Cloud - JDK 8 (default) or JDK 11 at cluster creation"]},
        "7.2.17": {"requiresCM": ["7.11.3"], "os": ["Cloud"], "db": ["Cloud"], "jdk": ["8", "11"], "notes": ["CDP Public Cloud - JDK 8 (default) or JDK 11 at cluster creation"]},
        "7.2.18": {"requiresCM": ["7.11.3"], "os": ["Cloud"], "db": ["Cloud"], "jdk": ["8", "11"], "notes": ["CDP Public Cloud - JDK 8 (default) or JDK 11 at cluster creation"]},
        "7.3.1-cloud": {"requiresCM": ["7.11.3"], "os": ["Cloud"], "db": ["Cloud"], "jdk": ["17"], "notes": ["CDP Public Cloud - JDK 17 (default), JDK 11 NOT supported, upgrades from 7.2.x keep JDK 8"]},
    },
    "graph": {
        "to": {
            "7.1.7 SP2": ["7.1.7"],
            "7.1.7 SP3": ["7.1.7", "7.1.7 SP2"],
            "7.1.8": ["7.1.7", "7.1.7 SP2", "7.1.7 SP3"],
            "7.1.9": ["7.1.8"],
            "7.1.9 SP1": ["7.1.9", "7.1.8"],
            "7.3.1": ["7.1.9 SP1", "7.1.9", "7.1.8"],
        },
    },
    "families": {
        "CDH": {"manager": "Cloudera Manager", "versions": ["5.16", "6.1", "6.2", "6.3"]},
        "HDP": {"manager": "Ambari", "versions": ["2.6.5", "3.1.0", "3.1.4", "3.1.5"]},
        "CDP Base": {"manager": "Cloudera Manager", "versions": ["7.1.7", "7.1.7 SP2", "7.1.7 SP3", "7.1.8", "7.1.9", "7.1.9 SP1", "7.3.1"]},
        "CDP Public Cloud": {"manager": "—", "versions": PUBLIC_CLOUD_VERSIONS, "notes": ["Cloud-native deployment", "Auto-scaling", "Managed services"]},
    },
}

SUPPORTED_OS = [
    {"name": "RHEL", "versions": [7, 8, 9]},
    {"name": "Ubuntu", "versions": [18, 20, 22]},
    {"name": "SLES", "versions": [12, 15]},
    {"name": "CentOS", "versions": [7]},
    {"name": "Oracle Linux", "versions": [8, 9]},
]

DB_BACKENDS = ["MySQL", "MariaDB", "Oracle", "PostgreSQL"]
SERVICES = ["HDFS", "Hive", "Impala", "HBase", "Kafka", "NiFi", "Ranger", "Atlas"]
JDK_VERSIONS = ["8", "11", "17"]
AVAILABLE_CMS = list(COMPAT["cm"].keys())

# CDP Public Cloud Support Lifecycle Information
CDP_PUBLIC_CLOUD_SUPPORT = {
    "7.3.1": {"ga_date": "December 2023", "eos_date": "December 2025", "lts": True},
    "7.2.18": {"ga_date": "April 2024", "eos_date": "September 2025", "lts": True},
    "7.2.17": {"ga_date": "June 2023", "eos_date": "June 2025", "lts": True},
    "7.2.16": {"ga_date": "January 2023", "eos_date": "June 2024", "lts": True},
    "7.2.15": {"ga_date": "May 2022", "eos_date": "November 2023", "lts": True},
    "7.2.12": {"ga_date": "November 2021", "eos_date": "May 2023", "lts": True},
}

# Ordered runtime list for CDP Base (used to block same/lower targets)
RUNTIME_ORDER = [
    "7.1.7",
    "7.1.7 SP2",
    "7.1.7 SP3",
    "7.1.8",
    "7.1.9",
    "7.1.9 SP1",
    "7.3.1",
]
RANK = {v: i for i, v in enumerate(RUNTIME_ORDER)}

# ===== Helpers =====
def normalize_os(name, version):
    n = str(name).strip()
    v = str(version).strip()
    return f"{n} {v}".replace("Ubuntu  ", "Ubuntu ")

def get_family_versions(family):
    return COMPAT["families"].get(family, {}).get("versions", [])

def get_family_manager(family):
    return COMPAT["families"].get(family, {}).get("manager", "—")

def get_current_cm_list(profile):
    if profile.get("sourceFamily") == "CDP Base":
        reqs = COMPAT["runtimes"].get(profile.get("currentRuntime"), {}).get("requiresCM", [])
        return reqs if reqs else AVAILABLE_CMS
    return AVAILABLE_CMS

def build_adjacency(to_map):
    adj = {}
    for target, from_list in to_map.items():
        for from_ver in from_list:
            if from_ver not in adj:
                adj[from_ver] = []
            adj[from_ver].append(target)
    return adj

def compare_runtime(current, target):
    a = RANK.get(current)
    b = RANK.get(target)
    if a is None or b is None:
        return None
    return a - b

def find_inplace_path(from_runtime, to_runtime):
    if not from_runtime or not to_runtime or from_runtime == to_runtime:
        return []
    
    adj = build_adjacency(COMPAT["graph"]["to"])
    q = [[from_runtime]]
    seen = {from_runtime}
    
    while q:
        path = q.pop(0)
        last = path[-1]
        if last == to_runtime:
            return path
        
        nexts = adj.get(last, [])
        for n in nexts:
            if n not in seen:
                seen.add(n)
                q.append(path + [n])
    
    return None

def choose_target_cm(profile, target_runtime):
    base_target = COMPAT["runtimes"].get(target_runtime)
    if not base_target:
        return None
    
    reqs = base_target.get("requiresCM", [])
    if profile.get("targetCM") and profile["targetCM"] in reqs:
        return profile["targetCM"]
    
    # If user specified a target CM, use it
    if profile.get("targetCM"):
        return profile["targetCM"]
    
    # Smart CM selection based on JDK requirements
    if profile.get("jdk"):
        target_jdk = profile.get("jdk")
        
        # For JDK 17, prefer CHF versions if available
        if target_jdk == "17":
            # Look for CHF versions first
            chf_versions = [cm for cm in reqs if "CHF" in cm]
            if chf_versions:
                return chf_versions[-1]  # Return latest CHF version
        
        # For JDK 8/11, prefer base versions
        base_versions = [cm for cm in reqs if "CHF" not in cm]
        if base_versions:
            return base_versions[-1]  # Return latest base version
    
    # Default: return the latest available CM
    return reqs[-1] if reqs else None

def compute_paths(profile):
    paths = []
    risk = []
    src_fam = profile.get("sourceFamily", "CDP Base")
    tgt_fam = profile.get("targetFamily", "CDP Base")

    if src_fam == "CDP Base" and tgt_fam == "CDP Base":
        current_base = COMPAT["runtimes"].get(profile.get("currentRuntime"))
        target_base = COMPAT["runtimes"].get(profile.get("targetRuntime"))

        if not current_base:
            risk.append(f"Current runtime {profile.get('currentRuntime')} not in CDP Base matrix.")
        if not target_base:
            risk.append(f"Target runtime {profile.get('targetRuntime')} not in CDP Base matrix.")
        
        if not current_base or not target_base:
            paths.append({
                "id": "bluegreen",
                "label": "Blue/Green Migration",
                "suitable": True,
                "summary": "Provision parallel cluster on supported OS/CM, validate, dual-run, cutover.",
                "stages": ["Provision target", "Sync configs & data", "Validate", "Cutover", "Decommission source"]
            })
            return {"paths": paths, "risk": risk}

        # Block same or lower targets
        cmp = compare_runtime(profile.get("currentRuntime"), profile.get("targetRuntime"))
        if cmp is not None:
            if cmp == 0:
                risk.append("Target runtime equals current — no upgrade path. Select a higher target version.")
                return {"paths": [], "risk": risk}
            if cmp > 0:
                risk.append("Target runtime is lower than current — downgrades are not supported.")
                return {"paths": [], "risk": risk}

        required_cms = target_base.get("requiresCM", [])
        chosen_target_cm = choose_target_cm(profile, profile.get("targetRuntime"))

        os_token = normalize_os(profile.get("os"), profile.get("osVersion"))
        cm_target = COMPAT["cm"].get(chosen_target_cm) if chosen_target_cm else None
        os_ok_for_cm = cm_target and os_token in cm_target.get("os", []) if cm_target else False
        os_ok_for_base = target_base.get("os") and os_token in target_base["os"] if target_base.get("os") else False

        if not os_ok_for_cm:
            risk.append(f"OS {os_token} not listed for CM {chosen_target_cm or '?'}.")
        if not os_ok_for_base:
            risk.append(f"OS {os_token} not listed for Runtime {profile.get('targetRuntime')}.")
        
        # Cloudera Manager JDK compatibility validation
        if profile.get("jdk") and cm_target:
            cm_jdk = profile.get("jdk")
            cm_jdk_supported = cm_target.get("jdk", [])
            
            if cm_jdk_supported and cm_jdk not in cm_jdk_supported:
                risk.append(f"⚠️ JDK {cm_jdk} not supported for CM {chosen_target_cm}. Supported versions: {', '.join(cm_jdk_supported)}")
                
                # Special handling for CHF versions
                if "CHF" in chosen_target_cm and cm_jdk == "17":
                    risk.append("ℹ️ Note: CM 7.11.3 CHF1+ adds JDK 17 support. Consider upgrading to CHF version.")
                elif chosen_target_cm == "7.11.3" and cm_jdk == "17":
                    risk.append("ℹ️ Note: CM 7.11.3 base only supports JDK 8 & 11. Upgrade to 7.11.3 CHF1+ for JDK 17 support.")
            else:
                # Add JDK compatibility notes
                if cm_target.get("notes"):
                    for note in cm_target.get("notes", []):
                        if "JDK" in note:
                            risk.append(f"CM JDK Note: {note}")
        if profile.get("db") == "MySQL":
            risk.append("Verify charset/collation and connector version for MySQL per DB requirements.")
        
        # Check JDK compatibility
        if profile.get("jdk"):
            target_jdk = profile.get("jdk");
            target_jdk_supported = target_base.get("jdk", []) if target_base else [];
            if target_jdk_supported and target_jdk not in target_jdk_supported:
                risk.append(f"JDK {target_jdk} not supported for target runtime {profile.get('targetRuntime')}. Supported versions: {', '.join(target_jdk_supported)}")
            
            # Enhanced JDK compatibility notes
            if target_base and target_base.get("notes"):
                for note in target_base.get("notes", []):
                    if "JDK" in note:
                        risk.append(f"JDK Note: {note}")
            
            # CDP Base specific JDK validation
            if profile.get("targetRuntime") == "7.3.1":
                if target_jdk == "8":
                    risk.append("ℹ️ Note: JDK 8 is supported but some components may need --add-opens/--add-exports JVM flags")
                elif target_jdk == "17":
                    risk.append("✅ JDK 17 is fully supported and recommended for 7.3.1")
                elif target_jdk == "11":
                    risk.append("ℹ️ Note: JDK 11 is supported but JDK 17 is recommended for 7.3.1")
            
            elif profile.get("targetRuntime") in ["7.1.9", "7.1.9 SP1"]:
                if target_jdk == "17":
                    risk.append("ℹ️ Note: JDK 17 is newly supported in 7.1.9+. Some components may need --add-opens/--add-exports JVM flags")
                elif target_jdk in ["8", "11"]:
                    risk.append(f"✅ JDK {target_jdk} is fully supported for {profile.get('targetRuntime')}")
        
        if profile.get("downtimeTolerance") == "Low":
            risk.append("Low downtime tolerance — consider blue/green or rolling plan.")

        inplace_hops = find_inplace_path(profile.get("currentRuntime"), profile.get("targetRuntime"))
        inplace_reachable = isinstance(inplace_hops, list) and len(inplace_hops) > 0
        inplace_suitable = inplace_reachable and os_ok_for_cm and os_ok_for_base and chosen_target_cm in required_cms

        paths.append({
            "id": "inplace",
            "label": f"In-place: {' → '.join(inplace_hops)}" if inplace_reachable else "In-place (no known direct path)",
            "suitable": inplace_suitable,
            "summary": f"Upgrade CM to {chosen_target_cm}, then Runtime along the path {' → '.join(inplace_hops)}." if inplace_reachable else "Current → Target path not present in matrix for direct in-place. Consider Blue/Green or augment matrix.",
            "stages": ["Pre-checks", "JDK/OS Prep", "CM Upgrade", "Runtime Upgrade", "Post-Validation"],
            "deps": {"requiredCM": required_cms, "osOK": os_ok_for_cm and os_ok_for_base, "dbSupported": target_base.get("db", [])},
            "hops": inplace_hops or [],
        })

        paths.append({
            "id": "bluegreen",
            "label": "Blue/Green Migration",
            "suitable": True,
            "summary": "Provision parallel cluster on supported OS/CM, validate, dual-run, and cutover.",
            "stages": ["Provision target", "Sync configs & data", "Validate", "Cutover", "Decommission source"],
            "deps": {"requiredCM": required_cms, "osOK": os_ok_for_base, "dbSupported": target_base.get("db", [])}
        })

        return {"paths": paths, "risk": risk}

    if (src_fam in ["CDH", "HDP"]) and tgt_fam == "CDP Base":
        target_base = COMPAT["runtimes"].get(profile.get("targetRuntime"))
        if not target_base:
            risk.append(f"Target runtime {profile.get('targetRuntime')} not in CDP Base matrix.")

        required_cms = target_base.get("requiresCM", []) if target_base else []
        chosen_target_cm = choose_target_cm(profile, profile.get("targetRuntime"))

        os_token = normalize_os(profile.get("os"), profile.get("osVersion"))
        cm_target = COMPAT["cm"].get(chosen_target_cm) if chosen_target_cm else None
        os_ok_for_cm = cm_target and os_token in cm_target.get("os", []) if cm_target else False
        os_ok_for_base = target_base and target_base.get("os") and os_token in target_base["os"] if target_base else False

        path_id = "migrate-cdh-cdpbase" if src_fam == "CDH" else "migrate-hdp-cdpbase"
        mgr = "Ambari → Cloudera Manager" if src_fam == "HDP" else "Cloudera Manager → newer CM"

        paths.append({
            "id": path_id,
            "label": f"{src_fam} → CDP Base Migration",
            "suitable": bool(target_base),
            "summary": f"{mgr}. Plan service-by-service transition, config translation, and validations.",
            "stages": ["Inventory & Assessment", "Provision Target", "Config & Data Migration", "Validation", "Cutover"],
            "deps": {"requiredCM": required_cms, "osOK": os_ok_for_cm and os_ok_for_base, "dbSupported": target_base.get("db", []) if target_base else [], "sourceManager": get_family_manager(src_fam), "targetManager": get_family_manager("CDP Base")},
        })

        paths.append({
            "id": "alt-public-cloud",
            "label": f"{src_fam} → CDP Public Cloud (Alternative)",
            "suitable": True,
            "summary": "Migrate priority workloads to CDP Public Cloud if infra refresh is planned.",
            "stages": ["Workload Selection", "Sizing", "Dual-run", "Cutover"],
            "deps": {"note": "Validate networking & security controls"}
        })

        return {"paths": paths, "risk": risk}

    if tgt_fam == "CDP Public Cloud":
        pc_version = profile.get("targetRuntime") or PUBLIC_CLOUD_VERSIONS[0]
        
        # Validate that the target runtime is a valid CDP Public Cloud version
        if pc_version not in PUBLIC_CLOUD_VERSIONS:
            risk.append(f"Target runtime '{pc_version}' is not a valid CDP Public Cloud version. Valid versions: {', '.join(PUBLIC_CLOUD_VERSIONS)}")
            return {"paths": [], "risk": risk}
        
        # For CDP Public Cloud to CDP Public Cloud, enforce strict version validation
        if src_fam == "CDP Public Cloud":
            current_pc_version = profile.get("currentRuntime")
            
            # Same version is invalid
            if current_pc_version == pc_version:
                risk.append("Target runtime equals current — no upgrade path. Select a higher target version.")
                return {"paths": [], "risk": risk}
            
            # Extract version numbers for comparison (e.g., "7.2.18" -> [7, 2, 18])
            try:
                current_parts = [int(x) for x in current_pc_version.split('.')]
                target_parts = [int(x) for x in pc_version.split('.')]
                
                # Compare version parts
                for i in range(max(len(current_parts), len(target_parts))):
                    current = current_parts[i] if i < len(current_parts) else 0
                    target = target_parts[i] if i < len(target_parts) else 0
                    if target > current:
                        break  # Valid upgrade
                    if target < current:
                        risk.append("Target runtime is lower than current — downgrades are not supported.")
                        return {"paths": [], "risk": risk}
                    if target == current and i == len(current_parts) - 1 and i == len(target_parts) - 1:
                        risk.append("Target runtime equals current — no upgrade path. Select a higher target version.")
                        return {"paths": [], "risk": risk}
                
                # JDK compatibility validation for CDP Public Cloud
                if profile.get("jdk"):
                    current_jdk = profile.get("jdk")
                    
                    # 7.3.1 has special JDK restrictions
                    if pc_version == "7.3.1":
                        if current_jdk == "11":
                            risk.append("⚠️ CRITICAL: JDK 11-based clusters CANNOT upgrade to 7.3.1. JDK 17 is required for 7.3.1.")
                            risk.append("Recommendation: Use Blue/Green migration to rebuild cluster with JDK 17, or stay on 7.2.x")
                            return {"paths": [], "risk": risk}
                        elif current_jdk == "8":
                            risk.append("ℹ️ Note: Upgrades from 7.2.x with JDK 8 will keep JDK 8. New clusters default to JDK 17.")
                        elif current_jdk == "17":
                            risk.append("✅ JDK 17 is fully supported for 7.3.1")
                    
                    # 7.2.x versions support JDK 8 and 11
                    elif pc_version in ["7.2.15", "7.2.16", "7.2.17", "7.2.18"]:
                        if current_jdk not in ["8", "11"]:
                            risk.append(f"⚠️ JDK {current_jdk} not supported for CDP Public Cloud {pc_version}. Supported: JDK 8 (default) or JDK 11")
                        else:
                            risk.append(f"✅ JDK {current_jdk} is supported for CDP Public Cloud {pc_version}")
                
            except ValueError:
                risk.append("Invalid version format for comparison. Please use standard version format (e.g., 7.2.18).")
                return {"paths": [], "risk": risk}
        
        paths.append({
            "id": "migrate-public-cloud",
            "label": f"{src_fam} → CDP Public Cloud",
            "suitable": True,
            "summary": f"Replatform workloads to Public Cloud data services (target release: {pc_version}). Favor dual-run to minimize downtime.",
            "stages": ["Inventory & Readiness", "Landing Zone & Security", "Data Migration", "Validation", "Cutover"]
        })
        paths.append({
            "id": "via-cdp-base",
            "label": f"{src_fam} → CDP Base → Public Cloud (two-step)",
            "suitable": True,
            "summary": f"Move to CDP Base first for governance alignment, then extend to Public Cloud (target release: {pc_version}).",
            "stages": ["Migrate to CDP Base", "Stabilize", "Extend to Public Cloud"]
        })
        return {"paths": paths, "risk": risk}

    paths.append({
        "id": "bluegreen-generic",
        "label": "Blue/Green Migration",
        "suitable": True,
        "summary": "Provision parallel environment, validate, and cut over.",
        "stages": ["Provision target", "Sync", "Validate", "Cutover"]
    })
    return {"paths": paths, "risk": risk}

# ===== API Routes =====
@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "message": "Upgrade Path Navigator API is running"})

@app.route('/api/compatibility', methods=['GET'])
def get_compatibility_data():
    return jsonify({
        "cm": COMPAT["cm"],
        "runtimes": COMPAT["runtimes"],
        "families": COMPAT["families"],
        "graph": COMPAT["graph"],
        "supportedOS": SUPPORTED_OS,
        "dbBackends": DB_BACKENDS,
        "services": SERVICES,
        "availableCMS": AVAILABLE_CMS,
        "runtimeOrder": RUNTIME_ORDER,
        "cdpPublicCloudSupport": CDP_PUBLIC_CLOUD_SUPPORT
    })

@app.route('/api/paths', methods=['POST'])
def calculate_paths():
    try:
        profile = request.json
        if not profile:
            return jsonify({"error": "No profile data provided"}), 400
        
        result = compute_paths(profile)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/family-versions/<family>', methods=['GET'])
def get_family_versions_api(family):
    versions = get_family_versions(family)
    return jsonify({"family": family, "versions": versions})

@app.route('/api/family-manager/<family>', methods=['GET'])
def get_family_manager_api(family):
    manager = get_family_manager(family)
    return jsonify({"family": family, "manager": manager})

@app.route('/api/current-cm-list', methods=['POST'])
def get_current_cm_list_api():
    try:
        profile = request.json
        if not profile:
            return jsonify({"error": "No profile data provided"}), 400
        
        cm_list = get_current_cm_list(profile)
        return jsonify({"cmList": cm_list})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/choose-target-cm', methods=['POST'])
def choose_target_cm_api():
    try:
        data = request.json
        if not data or 'profile' not in data or 'targetRuntime' not in data:
            return jsonify({"error": "Profile and targetRuntime required"}), 400
        
        target_cm = choose_target_cm(data['profile'], data['targetRuntime'])
        return jsonify({"targetCM": target_cm})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/normalize-os', methods=['POST'])
def normalize_os_api():
    try:
        data = request.json
        if not data or 'name' not in data or 'version' not in data:
            return jsonify({"error": "OS name and version required"}), 400
        
        normalized = normalize_os(data['name'], data['version'])
        return jsonify({"normalized": normalized})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/compare-runtime', methods=['POST'])
def compare_runtime_api():
    try:
        data = request.json
        if not data or 'current' not in data or 'target' not in data:
            return jsonify({"error": "Current and target runtime required"}), 400
        
        comparison = compare_runtime(data['current'], data['target'])
        return jsonify({"comparison": comparison})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/find-inplace-path', methods=['POST'])
def find_inplace_path_api():
    try:
        data = request.json
        if not data or 'fromRuntime' not in data or 'toRuntime' not in data:
            return jsonify({"error": "From and to runtime required"}), 400
        
        path = find_inplace_path(data['fromRuntime'], data['toRuntime'])
        return jsonify({"path": path})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/cdp-public-cloud-support', methods=['GET'])
def get_cdp_public_cloud_support():
    """Get CDP Public Cloud support lifecycle information"""
    return jsonify({
        "support": CDP_PUBLIC_CLOUD_SUPPORT,
        "notes": "Based on Cloudera Support Lifecycle Policy",
        "source": "https://www.cloudera.com/services-and-support/support-lifecycle-policy.html"
    })

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
