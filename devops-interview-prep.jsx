import { useState, useEffect, useRef } from "react";

// ─── DATA ────────────────────────────────────────────────────────────────────

const SECTIONS = [
  { id: "linux", label: "Linux & Shell", icon: "🐧", color: "#F59E0B" },
  { id: "docker", label: "Docker", icon: "🐳", color: "#06B6D4" },
  { id: "kubernetes", label: "Kubernetes", icon: "☸", color: "#3B82F6" },
  { id: "cicd", label: "CI/CD", icon: "🔄", color: "#10B981" },
  { id: "terraform", label: "Terraform/IaC", icon: "🏗️", color: "#8B5CF6" },
  { id: "aws", label: "AWS/Cloud", icon: "☁️", color: "#F97316" },
  { id: "monitoring", label: "Monitoring", icon: "📊", color: "#EC4899" },
  { id: "git", label: "Git & SCM", icon: "🌿", color: "#84CC16" },
  { id: "networking", label: "Networking", icon: "🌐", color: "#14B8A6" },
  { id: "security", label: "Security/DevSecOps", icon: "🔐", color: "#EF4444" },
  { id: "scenarios", label: "Real Scenarios", icon: "🎯", color: "#A78BFA" },
  { id: "behavioral", label: "Behavioral", icon: "🤝", color: "#FB923C" },
];

const CONTENT = {
  linux: {
    title: "Linux & Shell Scripting",
    subtitle: "The foundation of every DevOps role",
    concepts: [
      {
        name: "Process Management",
        points: [
          "ps aux / top / htop — view running processes with CPU/MEM usage",
          "kill -9 PID (SIGKILL) vs kill -15 PID (SIGTERM, graceful) — always try SIGTERM first",
          "nice / renice — adjust process CPU priority (-20 highest, +19 lowest)",
          "nohup command & — run process immune to hangups, backgrounded",
          "systemctl start/stop/restart/status/enable/disable — manage systemd services",
          "journalctl -u nginx -f --since '1 hour ago' — follow service logs",
          "lsof -p PID / lsof -i :8080 — list open files / who is using port 8080",
          "strace -p PID — trace system calls (debug hangs, file access issues)",
        ],
      },
      {
        name: "File System & Permissions",
        points: [
          "chmod 755 = rwxr-xr-x | chmod 644 = rw-r--r-- | chmod 600 = rw------- (SSH keys)",
          "chown user:group file — change ownership; chown -R for recursive",
          "find / -name '*.log' -mtime +30 -delete — find and delete logs older than 30 days",
          "du -sh /var/log/* | sort -rh | head -10 — top 10 largest directories",
          "df -h — disk free; df -i — inode usage (can be full even when disk space exists)",
          "ln -s /original /link — soft link (breaks if original moves); ln = hard link",
          "umask 022 — default file creation mask (files=644, dirs=755)",
          "stat file — detailed metadata: size, inode, access/modify/change times",
        ],
      },
      {
        name: "Networking Commands",
        points: [
          "netstat -tlnp / ss -tlnp — list listening ports and processes (ss is faster)",
          "curl -v / curl -I — verbose HTTP, headers only; add -k for insecure TLS",
          "tcpdump -i eth0 port 80 -w capture.pcap — capture network traffic",
          "traceroute / mtr — trace route with live stats; better than ping for debugging",
          "iptables -L -n -v — list firewall rules; -t nat for NAT table",
          "dig +short google.com / nslookup — DNS lookup; dig NS domain for nameservers",
          "ip addr show / ip route show — modern ifconfig/route replacement",
          "wget / curl -o — download files; curl supports more protocols",
        ],
      },
      {
        name: "Shell Scripting Essentials",
        points: [
          "set -euo pipefail — best practice: exit on error, undefined vars, pipe failures",
          "$(command) vs `backticks` — prefer $() for nesting: $(echo $(date))",
          "$? = last exit code; $# = arg count; $@ = all args; $0 = script name",
          "trap 'cleanup' EXIT ERR — always clean up temp files even on failure",
          "[ vs [[ — prefer [[ in bash: supports regex =~, no word splitting issues",
          "Arrays: arr=(a b c); echo ${arr[@]}; length: ${#arr[@]}",
          "Here-doc: cat <<EOF ... EOF — multi-line strings without escaping",
          "xargs -P4 -I{} cmd {} — parallel execution with 4 workers",
        ],
      },
    ],
    questions: [
      {
        q: "How do you find which process is using port 8080?",
        a: "Use `ss -tlnp | grep 8080` or `lsof -i :8080`. The output shows PID and process name. On older systems, `netstat -tlnp | grep 8080` works too.",
        level: "easy",
      },
      {
        q: "A disk shows 100% usage but `df -h` says it's 60% full. What happened?",
        a: "The inodes are exhausted. Run `df -i` to check inode usage. This happens when millions of tiny files exist (logs, temp files, container layers). Fix: find and delete small files with `find /path -type f | wc -l` to locate the directory, then clean up.",
        level: "medium",
      },
      {
        q: "How do you make a script resilient against failures?",
        a: "Add `set -euo pipefail` at the top: -e exits on any error, -u treats undefined variables as errors, -o pipefail catches failures in piped commands. Use `trap 'rm -f $tmpfile' EXIT` for cleanup. Validate inputs, use functions, and log everything to stderr with timestamps.",
        level: "medium",
      },
      {
        q: "Difference between hard link and soft link?",
        a: "Hard link: same inode, same data on disk. Deleting original doesn't break hard link. Cannot cross filesystems or link to directories. Soft/symbolic link: new inode pointing to a path name. Breaks if original is moved/deleted. Can cross filesystems. Use `ln` for hard, `ln -s` for soft.",
        level: "easy",
      },
      {
        q: "How do you find memory leaks or high memory consumers?",
        a: "Use `ps aux --sort=-%mem | head -20` or `top` sorted by memory (press M). Check `/proc/PID/status` for VmRSS (resident memory). For leaks over time, use `watch -n5 'ps aux --sort=-%mem | head -5'`. Smem is better as it accounts for shared memory.",
        level: "medium",
      },
      {
        q: "How do you troubleshoot a server that's slow/unresponsive?",
        a: "Systematic approach: 1) `uptime` — load average vs CPU count. 2) `top/htop` — CPU/memory consumers. 3) `iostat -x 1` — disk I/O wait. 4) `ss -s` — connection states, check for TIME_WAIT flood. 5) `dmesg | tail` — kernel OOM killer or hardware errors. 6) `df -h && df -i` — disk/inode space. 7) Check application logs. Aim to isolate: CPU, memory, disk I/O, or network.",
        level: "hard",
      },
      {
        q: "Write a script to rotate logs older than 7 days and compress them.",
        a: "```bash\n#!/bin/bash\nset -euo pipefail\nLOG_DIR='/var/log/myapp'\nfind \"$LOG_DIR\" -name '*.log' -mtime +1 -exec gzip {} \\;\nfind \"$LOG_DIR\" -name '*.gz' -mtime +7 -delete\necho \"$(date): Log rotation complete\" >> /var/log/rotation.log\n```\nAlternatively use logrotate with a config file in /etc/logrotate.d/ — preferred for production.",
        level: "medium",
      },
      {
        q: "What is a zombie process and how do you handle it?",
        a: "A zombie is a process that finished execution but still has an entry in the process table because its parent hasn't read its exit status (wait()). You can't kill a zombie with kill -9. Solution: kill or fix the parent process, which will then reap the zombie. Check with `ps aux | grep Z`. In containers, PID 1 must reap children — use tini or dumb-init as init process.",
        level: "hard",
      },
    ],
  },

  docker: {
    title: "Docker & Containerization",
    subtitle: "Build, ship, run — everywhere",
    concepts: [
      {
        name: "Core Architecture",
        points: [
          "Docker daemon (dockerd) runs as root, manages containers/images/networks/volumes",
          "Image = read-only layered filesystem (Union FS). Container = image + writable layer",
          "Each RUN/COPY/ADD in Dockerfile creates a new layer — order matters for cache",
          "Image layers are shared across containers — only the top writable layer is unique per container",
          "docker build --no-cache --platform linux/amd64 -t name:tag . — force rebuild, target arch",
          "Multi-stage builds: separate build env from runtime, drastically reduces image size",
          "BuildKit (DOCKER_BUILDKIT=1): parallel builds, cache mounts, secrets, faster",
          "Container namespaces: PID, NET, MNT, UTS, IPC, USER — kernel isolation primitives",
        ],
      },
      {
        name: "Dockerfile Best Practices",
        points: [
          "Use specific base image tags — never 'latest' in production (node:18.20-alpine3.19)",
          "Non-root user: RUN adduser -D appuser && USER appuser — never run app as root",
          "Order layers: rarely changed (deps) before frequently changed (code) for cache efficiency",
          "COPY package*.json ./ && RUN npm ci — install deps before copying source code",
          "Use .dockerignore: exclude node_modules, .git, *.log, tests — keeps context small",
          "ENTRYPOINT + CMD pattern: ENTRYPOINT is the executable, CMD provides defaults",
          "Multi-stage: `FROM node:18 AS builder` then `FROM node:18-alpine` COPY --from=builder",
          "HEALTHCHECK CMD curl -f http://localhost:8080/health || exit 1 — container health",
        ],
      },
      {
        name: "Networking & Storage",
        points: [
          "bridge (default): containers talk via docker0 bridge, NAT to host network",
          "host: container uses host network stack directly — best performance, less isolation",
          "none: no networking — for batch jobs that don't need network",
          "overlay: multi-host networking (Docker Swarm/K8s CNI uses similar concept)",
          "Named volumes (docker volume create): managed by Docker, survive container deletion",
          "Bind mounts (-v /host:/container): host path into container, good for dev",
          "tmpfs mounts: in-memory only, no persistence — for sensitive data, temp files",
          "docker network create mynet; --network mynet — custom bridge, DNS by container name",
        ],
      },
      {
        name: "Production Operations",
        points: [
          "--restart=always vs on-failure:3 — auto-restart policies for production",
          "--memory=512m --cpus=1.5 — resource limits (OOMKill at limit)",
          "docker system prune -af --volumes — free disk space (WARNING: removes all unused)",
          "docker save image | gzip > image.tar.gz — export image; docker load < image.tar.gz",
          "docker inspect container — full JSON: networking, mounts, env vars, state",
          "docker stats --no-stream — snapshot CPU/memory/IO for all containers",
          "docker exec -it container sh — exec into running container (no SSH needed)",
          "ECR/GCR/ACR/Docker Hub — container registries; use IRSA/Workload Identity for auth",
        ],
      },
    ],
    questions: [
      {
        q: "How do you reduce a Docker image from 1GB to under 100MB?",
        a: "1) Multi-stage build — compile in full image, copy binary to scratch/alpine. 2) Use alpine/distroless base instead of ubuntu. 3) Combine RUN commands with && to reduce layers. 4) Clean up in same RUN layer: `apt-get install -y pkg && rm -rf /var/lib/apt/lists/*`. 5) Use .dockerignore to exclude tests, docs, node_modules. 6) For Go/Rust: build static binary, use `FROM scratch`.",
        level: "medium",
      },
      {
        q: "What happens when you run `docker run`?",
        a: "1) Docker CLI sends request to dockerd via Unix socket. 2) dockerd checks if image exists locally. 3) If not, pulls from registry (authenticate, download layers). 4) Creates container filesystem (overlay). 5) Sets up network namespace, assigns IP. 6) Creates cgroups for resource limits. 7) Runs entrypoint/command as specified user. 8) Streams stdout/stderr to docker logs.",
        level: "medium",
      },
      {
        q: "Difference between CMD and ENTRYPOINT?",
        a: "ENTRYPOINT defines the executable that always runs. CMD provides default arguments to ENTRYPOINT or the default command if no ENTRYPOINT. `docker run image arg` — arg replaces CMD but not ENTRYPOINT. Use ENTRYPOINT for the main process (node, python, ./myapp). Use CMD for default args. Exec form (JSON array) is preferred over shell form — shell form wraps in /bin/sh -c, making PID 1 the shell, not your app (signals won't reach it).",
        level: "medium",
      },
      {
        q: "Container keeps restarting. How do you debug?",
        a: "1) `docker ps -a` — see exit code. 2) `docker logs container --tail=50` — last 50 lines before crash. 3) `docker logs container --previous` if already restarted. 4) `docker inspect container` — check State.ExitCode, State.Error. 5) Override entrypoint: `docker run --entrypoint sh image` to get shell. 6) Check resource limits — OOMKilled shows in inspect. Exit code 137=OOMKill, 139=segfault, 1=app error.",
        level: "medium",
      },
      {
        q: "How do you securely pass secrets to a Docker container?",
        a: "Never use ENV or ARG for secrets — they appear in `docker inspect` and image history. Options: 1) Docker secrets (Swarm). 2) Mount secrets at runtime as files: `-v /host/secrets:/app/secrets:ro`. 3) Pass via environment from a secrets manager at startup (Vault Agent, AWS Secrets Manager). 4) BuildKit `--secret` for build-time secrets that don't end up in layers. 5) In K8s: use Secrets mounted as files, not env vars.",
        level: "hard",
      },
      {
        q: "What's the difference between a container and a VM?",
        a: "VMs: full OS kernel per VM, hardware virtualization via hypervisor, GB in size, minutes to boot. Containers: share host kernel, isolated via namespaces/cgroups, MB in size, seconds to start. Containers are NOT VMs — they don't provide full isolation. A kernel exploit can escape a container but not a VM. For multi-tenant production: use gVisor, Kata Containers, or Firecracker for stronger isolation.",
        level: "easy",
      },
      {
        q: "How do you handle a Docker host running out of disk space?",
        a: "`docker system df` — see what's consuming space (images, containers, volumes, build cache). Clean: `docker image prune -a` (unused images), `docker container prune` (stopped containers), `docker volume prune` (unused volumes), `docker builder prune` (build cache). Set up automatic cleanup with cron: `docker system prune -f --filter until=24h`. Long-term: implement image tag lifecycle policies in your registry.",
        level: "medium",
      },
    ],
  },

  kubernetes: {
    title: "Kubernetes",
    subtitle: "Container orchestration at scale",
    concepts: [
      {
        name: "Architecture",
        points: [
          "Control plane: kube-apiserver (REST gateway), etcd (state store), kube-scheduler, kube-controller-manager, cloud-controller-manager",
          "Node components: kubelet (talks to API server, manages pods), kube-proxy (networking rules), container runtime (containerd/CRI-O)",
          "etcd: distributed key-value store. ALL cluster state lives here. Back it up regularly",
          "kube-scheduler: watches Pending pods, scores nodes (taints, affinity, resources), assigns nodeName",
          "Controllers: Deployment, ReplicaSet, StatefulSet, DaemonSet, Job, CronJob — reconciliation loops",
          "Admission controllers: ValidatingWebhookConfiguration, MutatingWebhookConfiguration — policy enforcement",
          "CRD + Operator pattern: extend K8s API with custom resources + custom controller",
          "kubectl communicates with kube-apiserver via HTTPS, authenticates via kubeconfig cert/token",
        ],
      },
      {
        name: "Workload Resources",
        points: [
          "Deployment: stateless apps, rolling updates, rollback. replicas, strategy (RollingUpdate/Recreate)",
          "StatefulSet: ordered pod creation/deletion, stable network IDs (pod-0, pod-1), PVCs per pod",
          "DaemonSet: one pod per node (log collectors, monitoring agents, CNI plugins)",
          "Job/CronJob: run-to-completion workloads; parallelism, completions, backoffLimit",
          "PodDisruptionBudget (PDB): minAvailable/maxUnavailable — protect app during node drain",
          "HorizontalPodAutoscaler: scale replicas on CPU/memory/custom metrics (needs metrics-server)",
          "VerticalPodAutoscaler: right-size CPU/memory requests (Off/Auto/Recreate mode)",
          "KEDA: event-driven autoscaling — scale on queue depth, Kafka lag, HTTP RPS, etc.",
        ],
      },
      {
        name: "Networking Deep Dive",
        points: [
          "Pod CIDR: every pod gets a unique IP. Node CIDR: subnet per node. No NAT between pods",
          "CNI plugins: Calico (NetworkPolicy + BGP), Flannel (simple overlay), Cilium (eBPF, best performance)",
          "NetworkPolicy: default allow-all. Add policies to restrict ingress/egress by pod selector/namespace/CIDR",
          "Service types: ClusterIP (internal), NodePort (30000-32767), LoadBalancer (cloud LB), ExternalName",
          "kube-proxy modes: iptables (default), IPVS (better at scale 1000+ services), eBPF (Cilium)",
          "Ingress controller: nginx-ingress, Traefik, AWS ALB Ingress, Kong — L7 routing, TLS termination",
          "Gateway API: next-gen Ingress with more features (HTTPRoute, TCPRoute, GRPCRoute)",
          "Service mesh: Istio, Linkerd — mTLS, traffic management, observability between services",
        ],
      },
      {
        name: "Storage, Config, Security",
        points: [
          "ConfigMap: non-sensitive config as env vars or mounted files. Hot-reload via volume mount",
          "Secret: base64 encoded (NOT encrypted). Use Sealed Secrets or External Secrets Operator for GitOps",
          "PV/PVC/StorageClass: dynamic provisioning with CSI drivers. WaitForFirstConsumer avoids zone mismatch",
          "RBAC: Role+RoleBinding (namespace), ClusterRole+ClusterRoleBinding (cluster). Least privilege",
          "ServiceAccount + IRSA (AWS) / Workload Identity (GCP): pod-level cloud permissions without keys",
          "PodSecurityAdmission (PSA): Baseline/Restricted profiles replace deprecated PodSecurityPolicy",
          "NetworkPolicy: enforce zero-trust networking between pods and namespaces",
          "OPA/Gatekeeper or Kyverno: policy-as-code for resource validation and mutation",
        ],
      },
    ],
    questions: [
      {
        q: "Walk me through what happens when you kubectl apply a Deployment.",
        a: "1) kubectl serializes the manifest to JSON, sends HTTP PATCH/POST to kube-apiserver. 2) API server authenticates (cert/token), authorizes (RBAC), runs admission controllers (validates, mutates). 3) Persists object to etcd. 4) Deployment controller watches etcd via informer, notices new/changed Deployment. 5) Creates/updates ReplicaSet. 6) ReplicaSet controller creates Pod objects. 7) Scheduler watches Pending pods, selects a node (filters by resources/taints/affinity, scores). 8) Scheduler writes nodeName to Pod spec. 9) Kubelet on that node watches for pods assigned to it, pulls image, starts container via CRI. 10) Kubelet updates Pod status.",
        level: "hard",
      },
      {
        q: "Pod is in CrashLoopBackOff. Walk through your debugging process.",
        a: "1) `kubectl describe pod <name>` — read Events section, check Last State exit code (137=OOM, 1=app error, 139=segfault). 2) `kubectl logs <pod> --previous` — logs from crashed container. 3) If liveness probe issue — check initialDelaySeconds, consider adding startupProbe. 4) If OOM — check memory limits, add more or fix leak. 5) If config issue — verify env vars, secrets, configmaps are mounted correctly. 6) Temporarily override command with `sleep infinity` to exec in and debug manually.",
        level: "medium",
      },
      {
        q: "How do you do a zero-downtime deployment?",
        a: "Use RollingUpdate strategy with: maxUnavailable: 0 and maxSurge: 1 (or 25%). Set readinessProbe so traffic only goes to ready pods. Set preStop hook with sleep to drain connections before pod stops. Set terminationGracePeriodSeconds high enough for graceful shutdown. Use PodDisruptionBudget to protect minimum availability during node drains. Test: `kubectl rollout status deployment/name` to watch. Rollback: `kubectl rollout undo deployment/name`.",
        level: "hard",
      },
      {
        q: "Difference between liveness, readiness, and startup probes?",
        a: "Liveness: is the container alive? If fails → container is killed and restarted. Use for deadlock detection. Readiness: is the container ready to serve traffic? If fails → removed from Service endpoints (no traffic), but NOT restarted. Use during startup and when temporarily overloaded. Startup: is the app done starting? Liveness/readiness disabled until startup succeeds. Use for slow-starting apps. Example: startup gives 5min window, then liveness checks every 10s.",
        level: "medium",
      },
      {
        q: "How do you handle secrets in Kubernetes securely?",
        a: "K8s Secrets are base64, not encrypted by default. Production approaches: 1) Enable etcd encryption at rest (EncryptionConfiguration). 2) External Secrets Operator: syncs from AWS Secrets Manager/Vault into K8s Secrets automatically. 3) Sealed Secrets (Bitnami): encrypt secrets client-side with cluster public key, safe to commit to Git. 4) Vault Agent Injector: sidecar injects secrets as files. 5) IRSA/Workload Identity: apps access cloud secrets APIs directly without storing credentials in K8s.",
        level: "hard",
      },
      {
        q: "What is a DaemonSet and when do you use it?",
        a: "DaemonSet ensures exactly one pod runs on each node (or a subset via nodeSelector/affinity). Use cases: log collectors (Fluentd, Filebeat), monitoring agents (Datadog agent, Prometheus node-exporter), CNI plugins, storage drivers (Ceph), security scanners. Unlike Deployments, DaemonSets don't need replica count — they follow node count automatically. New nodes get the pod; deleted nodes lose it.",
        level: "easy",
      },
      {
        q: "How would you migrate a stateful application (like PostgreSQL) to Kubernetes?",
        a: "1) Use StatefulSet (not Deployment) for stable pod names and PVCs per pod. 2) Use a headless Service for stable DNS: postgres-0.postgres-headless.ns.svc.cluster.local. 3) StorageClass with WaitForFirstConsumer and appropriate IOPS. 4) Use an operator (CloudNativePG, CrunchyData) — they handle failover, backups, config. 5) Anti-affinity rules to spread pods across nodes/AZs. 6) PodDisruptionBudget: minAvailable: 1 for primary. 7) Regular etcd-style backup via CronJob to S3. Never run stateful apps in K8s without an operator for production.",
        level: "hard",
      },
      {
        q: "Explain Kubernetes RBAC with a practical example.",
        a: "RBAC has 4 objects: Role (namespace verbs on resources), ClusterRole (cluster-wide), RoleBinding (who gets a Role), ClusterRoleBinding (who gets a ClusterRole). Example: CI/CD pipeline SA that can only deploy in `production` namespace: create Role with verbs [get,list,patch,update] on [deployments,pods], create RoleBinding binding that Role to ServiceAccount `ci-deployer` in `production`. Test: `kubectl auth can-i update deployments --as=system:serviceaccount:production:ci-deployer -n production`.",
        level: "medium",
      },
    ],
  },

  cicd: {
    title: "CI/CD Pipelines",
    subtitle: "Automate the path from code to production",
    concepts: [
      {
        name: "Pipeline Design Principles",
        points: [
          "Shift-left: run tests, security scans, linting as early as possible in the pipeline",
          "Fast feedback loop: unit tests < 5min, full pipeline < 30min — longer pipelines don't get fixed",
          "Fail fast: order stages — lint → unit test → build → integration → security → deploy",
          "Immutable artifacts: build once, promote same artifact through dev→staging→prod",
          "Pipeline as code: Jenkinsfile, .gitlab-ci.yml, .github/workflows — version controlled",
          "Branch strategy: Trunk-based development (preferred) or GitFlow for complex releases",
          "Feature flags: decouple deploy from release — deploy dark, enable for % of users",
          "Blue-green / Canary: reduce risk by limiting blast radius of bad deployments",
        ],
      },
      {
        name: "GitHub Actions",
        points: [
          "Workflow: YAML in .github/workflows/, triggered by push/PR/schedule/manual",
          "Job: runs on a runner (ubuntu-latest, self-hosted). Steps run sequentially within a job",
          "Jobs run in parallel by default; use `needs: [job1]` for dependencies",
          "Actions: reusable steps from marketplace (actions/checkout, docker/build-push-action)",
          "Secrets: `${{ secrets.MY_SECRET }}` — stored in repo/org settings, never logged",
          "OIDC: keyless auth to AWS/GCP/Azure from GitHub Actions — no long-lived credentials",
          "Environments: dev/staging/prod with protection rules (required reviewers, wait timer)",
          "Matrix builds: test across multiple OS/versions in parallel",
        ],
      },
      {
        name: "GitLab CI / Jenkins",
        points: [
          "GitLab: .gitlab-ci.yml, stages, jobs, artifacts, cache, environments, rules",
          "GitLab runners: shared (SaaS) vs specific (self-hosted). Use docker executor in K8s",
          "Artifacts: pass files between jobs (test reports, binaries, container image digests)",
          "Cache: speed up pipelines (node_modules, pip cache) — keyed by branch/commit",
          "Jenkins: Jenkinsfile (declarative preferred over scripted), agents, stages, parallel",
          "Jenkins shared libraries: reusable Groovy code across pipelines (DRY)",
          "Blue Ocean / Jenkins X — modern K8s-native Jenkins wrappers",
          "ArgoCD + Argo Workflows: GitOps CD + workflow engine for K8s-native CI/CD",
        ],
      },
      {
        name: "Deployment Strategies",
        points: [
          "Rolling: gradually replace old pods with new. No downtime, but two versions run simultaneously",
          "Blue-Green: identical environments, switch load balancer. Instant rollback, double cost",
          "Canary: route X% to new version. Observe metrics before full rollout. Use Flagger/Argo Rollouts",
          "Feature flags: LaunchDarkly, Unleash — deploy code disabled, enable per user/segment",
          "GitOps: Git is source of truth. ArgoCD/Flux reconciles cluster state to match Git",
          "Helm: package manager for K8s. Chart = templates + values. `helm upgrade --install`",
          "Kustomize: overlay-based config management. No templating, uses patches",
          "Semantic versioning + conventional commits: automate CHANGELOG and version bumps",
        ],
      },
    ],
    questions: [
      {
        q: "How do you design a CI/CD pipeline for a microservices app?",
        a: "Per-service pipelines that trigger on changes to that service's directory. Stages: 1) Lint + unit tests (fast, <3min). 2) Build Docker image, tag with git SHA. 3) Security scan (Trivy/Snyk) — fail on CRITICAL. 4) Push to registry. 5) Deploy to dev (auto). 6) Integration/E2E tests. 7) Promote to staging (auto on main). 8) Deploy to prod (manual approval or canary). Use image digest (not tags) for traceability. Store pipeline config in the same repo as code.",
        level: "hard",
      },
      {
        q: "How do you implement zero-downtime deployments in a pipeline?",
        a: "Application side: readiness probes, graceful shutdown (handle SIGTERM, drain connections), preStop sleep hook. K8s side: RollingUpdate with maxUnavailable=0, PodDisruptionBudget. Pipeline side: `kubectl rollout status` to verify rollout completes before marking pipeline green. Health check endpoint that verifies DB connection, dependency health. Automated rollback: if error rate > threshold in 10min post-deploy, trigger `kubectl rollout undo`.",
        level: "hard",
      },
      {
        q: "What is GitOps and how does it differ from traditional CD?",
        a: "GitOps: Git is the single source of truth for cluster state. A controller (ArgoCD/Flux) continuously reconciles cluster to match Git. Benefits: full audit trail, easy rollback (git revert), no cluster credentials in pipeline, drift detection. Traditional CD: pipeline has cluster credentials, pushes changes. GitOps: pipeline pushes to Git, controller pulls from Git. Secret management is the hard part — use Sealed Secrets or External Secrets so secrets are also in Git safely.",
        level: "medium",
      },
      {
        q: "How do you prevent sensitive data from leaking in CI pipelines?",
        a: "1) Use CI/CD secrets store — never hardcode credentials in YAML. 2) Scan repo for secrets: pre-commit hooks with gitleaks/detect-secrets. 3) OIDC federated identity: no long-lived credentials at all. 4) Mask secrets in logs — CI systems auto-mask registered secrets. 5) Use short-lived tokens (STS AssumeRole, Vault dynamic secrets). 6) Separate service accounts per environment with least privilege. 7) Never echo environment variables in scripts.",
        level: "medium",
      },
      {
        q: "Build is green but deployment fails in prod only. How do you debug?",
        a: "Likely environment difference. Check: 1) Env-specific config (different DB, API endpoints). 2) Secrets mounted correctly in prod. 3) Resource limits different in prod (OOMKill). 4) Network policies blocking connections in prod. 5) Different K8s version or admission controllers. 6) `kubectl describe pod` + logs in prod vs staging. 7) Enable equivalent logging/debug in prod temporarily. Principle: environments should be as identical as possible — use same Helm chart, only override values per environment.",
        level: "medium",
      },
      {
        q: "Explain how you would set up a canary deployment.",
        a: "Using Argo Rollouts: define Rollout resource with canary strategy — steps like setWeight: 10 (10% traffic), pause for analysis, setWeight: 50, etc. AnalysisTemplate queries Prometheus: if error rate > 1% or p99 latency > 500ms, automatically abort and rollback. Alternatively with vanilla K8s: run two Deployments (stable + canary) with same selector label, adjust replica count for traffic split (9 stable : 1 canary = 10% canary). Monitor with `kubectl get rollout -w` or Argo Rollouts dashboard.",
        level: "hard",
      },
    ],
  },

  terraform: {
    title: "Terraform & Infrastructure as Code",
    subtitle: "Codify your infrastructure",
    concepts: [
      {
        name: "Core Concepts",
        points: [
          "Providers: plugins that manage resources (aws, google, azure, kubernetes, helm)",
          "Resources: infrastructure objects. Data sources: read existing infrastructure",
          "State: terraform.tfstate — the source of truth mapping config to real infrastructure",
          "Plan: shows proposed changes without applying. Apply: executes the plan",
          "Modules: reusable, encapsulated groups of resources. DRY principle for IaC",
          "Variables (input), Outputs (export values), Locals (computed values)",
          "Workspaces: multiple state files from same config (use sparingly — prefer separate dirs)",
          "terraform import: bring existing infrastructure under Terraform management",
        ],
      },
      {
        name: "State Management",
        points: [
          "Remote state: S3 + DynamoDB (AWS), GCS, Terraform Cloud — never commit .tfstate to Git",
          "State locking: DynamoDB table prevents concurrent runs from corrupting state",
          "terraform state list/show/mv/rm — inspect and surgically modify state",
          "State drift: real infra differs from state. `terraform refresh` / `terraform plan` detects it",
          "Sensitive values in state are stored in plaintext — encrypt S3 bucket, use restricted IAM",
          "Partial apply: state may be inconsistent after failure. Review plan carefully before reapply",
          "Backend config: separate file or -backend-config flag to avoid committing credentials",
          "terraform state pull/push — manual state manipulation (use with extreme caution)",
        ],
      },
      {
        name: "Best Practices",
        points: [
          "Module structure: modules/vpc/, modules/eks/, modules/rds/ — reusable, versioned",
          "Pin provider versions: `~> 5.0` (minor updates ok) in required_providers block",
          "Pin module versions: `source = 'terraform-aws-modules/vpc/aws' version = '5.1.2'`",
          "Use terragrunt for DRY multi-environment setups — avoids duplicating backend config",
          "Run terraform validate + tflint + checkov/tfsec in CI before plan",
          "Separate state per environment AND per component (vpc, eks, rds separate states)",
          "Avoid count for resources with different properties — use for_each with maps",
          "terraform plan -out=tfplan; terraform apply tfplan — deterministic applies in CI",
        ],
      },
      {
        name: "Advanced Patterns",
        points: [
          "Dynamic blocks: generate repeated nested blocks (security group rules, tags)",
          "for_each vs count: for_each preserves identity on list changes; count reindexes",
          "depends_on: explicit dependency when implicit dependency can't be detected",
          "Provisioners (local-exec, remote-exec): last resort — use userdata/cloud-init instead",
          "Data sources: aws_ami, aws_vpc, aws_caller_identity — read existing resources",
          "terraform_remote_state: read outputs from another state file (cross-module dependency)",
          "Lifecycle rules: create_before_destroy, prevent_destroy, ignore_changes",
          "Null resource + triggers: re-run provisioner on specific changes",
        ],
      },
    ],
    questions: [
      {
        q: "What happens if two engineers run terraform apply simultaneously?",
        a: "Without state locking: both reads same state, both plans, both apply — state corruption, duplicate/conflicting resources. With DynamoDB locking: second apply fails with 'Error acquiring the state lock'. Fix: always use remote state with locking. In practice: run Terraform in CI/CD only (not locally) to avoid this. Use Atlantis or Terraform Cloud for plan/apply via PR comments with automatic locking.",
        level: "medium",
      },
      {
        q: "How do you manage multiple environments with Terraform?",
        a: "Recommended: separate directories per environment (environments/dev/, environments/prod/) each with their own backend state. Share code via modules. Terragrunt makes this DRY by generating backend config per env. Avoid workspaces for environment separation — they share the same code, easy to accidentally apply dev config to prod. Use different variable files: `terraform apply -var-file=prod.tfvars`. Each env should have its own AWS account ideally.",
        level: "medium",
      },
      {
        q: "Someone manually changed a resource in AWS console. What happens with Terraform?",
        a: "This is state drift. Next `terraform plan` detects the difference between state (expected) and real infrastructure and shows a diff to revert the manual change. Options: 1) Apply to revert to IaC-defined state (preferred — enforces IaC discipline). 2) Update the Terraform code to match the manual change, then plan shows no diff. 3) `terraform state rm` + `terraform import` if the change was intentional and complex. Prevention: use SCPs/IAM policies to block manual console changes in prod.",
        level: "medium",
      },
      {
        q: "How do you refactor Terraform code without destroying resources?",
        a: "Use `terraform state mv` to rename resources in state without recreating them. Example: renaming `aws_instance.old` to `aws_instance.new` — update the code, then `terraform state mv aws_instance.old aws_instance.new`. For moving to modules: `terraform state mv aws_instance.server module.app.aws_instance.server`. Always take a state backup first: `terraform state pull > backup.tfstate`. Test with plan after the move to verify no changes shown.",
        level: "hard",
      },
      {
        q: "What's the difference between count and for_each?",
        a: "count uses an index (0,1,2). Problem: deleting middle item reindexes everything after it, causing unnecessary destroy/recreate. for_each uses a map/set key — each resource identified by key, not index. Deleting one key doesn't affect others. Use for_each for most resources: `for_each = { 'web' = {...}, 'api' = {...} }`. Use count for simple boolean resource creation: `count = var.enable_monitoring ? 1 : 0`.",
        level: "medium",
      },
      {
        q: "How do you handle Terraform secrets?",
        a: "Never put secrets in .tf files or variable defaults. Options: 1) Pass via env vars: `TF_VAR_db_password` — set from CI secrets. 2) Use data sources to fetch from AWS Secrets Manager / SSM Parameter Store at apply time. 3) Vault provider: fetch dynamic credentials. 4) Mark variables as `sensitive = true` — hides from plan output. 5) Use separate Terraform run for secret-containing resources with stricter access. Note: secrets still end up in state — encrypt state bucket.",
        level: "hard",
      },
    ],
  },

  aws: {
    title: "AWS & Cloud Fundamentals",
    subtitle: "Design, build, and operate at cloud scale",
    concepts: [
      {
        name: "Core Services",
        points: [
          "EC2: virtual machines. AMI (image), instance types, On-Demand/Spot/Reserved pricing",
          "S3: object storage. Versioning, lifecycle policies, cross-region replication, encryption (SSE-S3/KMS)",
          "VPC: virtual network. Subnets (public/private), route tables, IGW, NAT Gateway, VPC peering",
          "IAM: Users, Groups, Roles, Policies. Least privilege. Roles for EC2/Lambda, IRSA for EKS",
          "RDS: managed relational DB. Multi-AZ (HA), Read Replicas (scale reads), automated backups",
          "EKS: managed Kubernetes. Managed node groups vs Fargate. IRSA for pod-level IAM",
          "Lambda: serverless functions. Event-driven, up to 15min timeout, 10GB memory max",
          "CloudFront: CDN. Edge locations, origins, cache behaviors, WAF integration",
        ],
      },
      {
        name: "Networking & Security",
        points: [
          "Security Groups: stateful firewall at instance/ENI level. Inbound + outbound rules",
          "NACLs: stateless firewall at subnet level. Rules evaluated in order, explicit allow AND deny",
          "Private subnets + NAT Gateway: instances access internet, internet can't initiate connections",
          "ALB vs NLB: ALB is L7 (HTTP/S, path/host routing, WAF). NLB is L4 (TCP/UDP, ultra-low latency)",
          "Route53: DNS + health checks. Routing policies: Simple, Weighted, Latency, Failover, Geolocation",
          "AWS WAF: web application firewall. Rules for SQL injection, XSS, rate limiting, IP blocking",
          "Secrets Manager vs SSM Parameter Store: SM auto-rotates, expensive. SSM free tier, manual rotation",
          "KMS: managed encryption keys. CMK (customer) vs AWS-managed. Key policies + IAM",
        ],
      },
      {
        name: "High Availability & Scaling",
        points: [
          "Multi-AZ: deploy across ≥2 AZs. RDS Multi-AZ = synchronous standby, auto-failover",
          "Auto Scaling Groups: min/max/desired. Policies: target tracking (keep CPU at 60%), step, scheduled",
          "ELB: distributes traffic. Health checks remove unhealthy instances automatically",
          "ElastiCache (Redis/Memcached): in-memory caching. Reduce DB load, session storage",
          "SQS: message queue. Decouple services, buffer spikes. Standard vs FIFO. DLQ for failed messages",
          "SNS: pub/sub notifications. Fan-out to SQS, Lambda, email, HTTP endpoints",
          "CloudFront + S3: static site hosting with global CDN, DDoS protection at edge",
          "RTO vs RPO: Recovery Time Objective (how long to recover), Recovery Point Objective (how much data loss acceptable)",
        ],
      },
      {
        name: "Cost & Operations",
        points: [
          "Cost Explorer + Budgets: track spend, set alerts. Tag all resources for cost allocation",
          "Savings Plans vs Reserved Instances: SP flexible (any instance type), RI specific. 30-60% savings",
          "Spot Instances: up to 90% cheaper, can be interrupted. Use for batch, CI/CD, stateless workers",
          "CloudWatch: metrics, logs, alarms, dashboards. Agent for custom metrics from EC2",
          "CloudTrail: API audit log. Who did what, when, from where. Enable in all regions",
          "AWS Config: compliance rules, resource inventory, change history",
          "Trusted Advisor: checks for cost optimization, security, fault tolerance, performance",
          "AWS Organizations + SCPs: multi-account strategy, enforce policies across all accounts",
        ],
      },
    ],
    questions: [
      {
        q: "An EC2 instance can't reach the internet. Walk through your debugging.",
        a: "Systematic check: 1) Is it in a public subnet with public IP/Elastic IP? Private subnet needs NAT Gateway. 2) Route table — does subnet have route 0.0.0.0/0 → IGW (public) or NAT GW (private)? 3) Security Group — outbound rules allow traffic (default allows all out). 4) NACL — stateless, check both inbound and outbound rules. 5) Instance level — check OS firewall (iptables), verify default route with `ip route show`. 6) Is IGW attached to VPC?",
        level: "medium",
      },
      {
        q: "How do you design a highly available 3-tier web application on AWS?",
        a: "Web tier: ALB across 2+ AZs → ASG of EC2/ECS in private subnets. App tier: ASG in private subnets behind internal ALB. DB tier: RDS Multi-AZ in private subnets (no public access). Caching: ElastiCache Redis in front of RDS. CDN: CloudFront for static assets. DNS: Route53 with health checks and failover. All subnets spread across ≥2 AZs. Backup: automated RDS snapshots to S3. Target: 99.99% availability = < 52min downtime/year.",
        level: "hard",
      },
      {
        q: "What is IRSA and why is it better than instance profiles?",
        a: "IRSA (IAM Roles for Service Accounts): binds an IAM role to a K8s ServiceAccount via OIDC federation. Each pod/SA gets its own minimal IAM role. Instance profile: all pods on the node share the node's IAM role — overprovisioned, blast radius is the whole node. With IRSA: if one pod is compromised, only its role's permissions are exposed. Implementation: annotate ServiceAccount with `eks.amazonaws.com/role-arn`, trust policy in IAM role trusts the EKS OIDC issuer.",
        level: "hard",
      },
      {
        q: "Your RDS database is slow. How do you investigate?",
        a: "1) CloudWatch metrics: CPUUtilization, DatabaseConnections, ReadIOPS/WriteIOPS, FreeableMemory. 2) Enhanced Monitoring: OS-level metrics (per-process CPU). 3) Performance Insights: identify top SQL queries by load. 4) Slow query log: enable via parameter group, query logs in CloudWatch. 5) Check: connection pool exhaustion (too many connections), missing indexes, long-running transactions, lock contention. Solutions: Read Replica for read-heavy loads, ElastiCache for repeated queries, index optimization, connection pooling (PgBouncer for Postgres).",
        level: "hard",
      },
      {
        q: "How do you reduce AWS costs by 40%?",
        a: "Quick wins: 1) Right-size EC2 instances using Compute Optimizer recommendations. 2) Delete unattached EBS volumes and unused Elastic IPs. 3) Move to Graviton (ARM) instances — 20% cheaper, better performance. 4) Spot Instances for stateless/batch workloads. 5) Purchase Savings Plans for baseline workloads. 6) S3 Intelligent-Tiering for infrequently accessed data. 7) Delete unused snapshots, old ECR images. 8) Review data transfer costs (same-AZ traffic is free). Set up Cost Anomaly Detection alerts.",
        level: "medium",
      },
    ],
  },

  monitoring: {
    title: "Monitoring, Logging & Observability",
    subtitle: "Know what's happening before users do",
    concepts: [
      {
        name: "Three Pillars of Observability",
        points: [
          "Metrics: numeric time-series data. Prometheus (pull), Datadog, CloudWatch. Good for alerting",
          "Logs: timestamped event records. ELK Stack, Loki+Grafana, CloudWatch Logs, Splunk",
          "Traces: distributed request flows across services. Jaeger, Zipkin, AWS X-Ray, Tempo",
          "Events + Alerts: actionable notifications. PagerDuty, OpsGenie, Slack webhooks",
          "SLI: what you measure (error rate, latency). SLO: target (99.9% success). SLA: contractual SLO",
          "Error budget: 100% - SLO. 99.9% SLO = 43.8min/month error budget. Spend wisely",
          "The Four Golden Signals (Google SRE): Latency, Traffic, Errors, Saturation",
          "USE Method: Utilization, Saturation, Errors — for every resource (CPU, disk, network)",
        ],
      },
      {
        name: "Prometheus & Grafana",
        points: [
          "Prometheus: pull-based, scrapes /metrics endpoints every 15s (configurable)",
          "PromQL: powerful query language. `rate(http_requests_total[5m])` — requests/sec over 5min",
          "Alertmanager: routes alerts, deduplicates, groups, silences. Receivers: Slack, PagerDuty, email",
          "Recording rules: pre-compute expensive queries, save as new metrics for dashboards",
          "kube-state-metrics: exposes K8s object state (pod restarts, deployment replicas) as metrics",
          "node-exporter: OS metrics (CPU, memory, disk, network) from each node",
          "Pushgateway: for short-lived jobs that can't be scraped (batch jobs, cron)",
          "Grafana: visualization. Dashboards, variables, annotations, alerting. Connect to multiple datasources",
        ],
      },
      {
        name: "Logging Best Practices",
        points: [
          "Structured logging: JSON format. Machine-parseable, easy to query/filter/aggregate",
          "Log levels: ERROR (actionable), WARN (notable), INFO (operational), DEBUG (development only)",
          "Correlation IDs: trace-id passed through all services in headers, logged everywhere",
          "Never log PII/secrets: passwords, tokens, credit cards, SSNs — compliance + security",
          "Log retention: hot (7-30 days in ELK/Loki), cold (1 year in S3 Glacier) — balance cost",
          "ELK: Elasticsearch (store/search), Logstash (ingest/transform), Kibana (visualize)",
          "Grafana Loki: log aggregation system. Uses same label model as Prometheus — cheaper than ELK",
          "Fluentd/Fluent Bit: lightweight log collector. DaemonSet in K8s, ships to Loki/ES/CloudWatch",
        ],
      },
      {
        name: "Alerting & Incident Response",
        points: [
          "Alert fatigue: too many false positives → alerts ignored. Only alert on user-impacting issues",
          "Alert on symptoms not causes: 'error rate > 1%' not 'CPU > 80%' (CPU high might be fine)",
          "Runbooks: every alert must link to a runbook with diagnosis and remediation steps",
          "Severity levels: P1 (all hands, pager), P2 (business hours urgent), P3 (queue for next sprint)",
          "On-call rotation: PagerDuty/OpsGenie. Follow the sun for 24/7 global coverage",
          "Incident postmortems: blameless, focus on system improvement. 5 Whys, timeline, action items",
          "MTTR (Mean Time To Recover) and MTBF (Mean Time Between Failures) — track and improve",
          "Chaos engineering: proactively inject failures (Chaos Monkey, LitmusChaos) to find weaknesses",
        ],
      },
    ],
    questions: [
      {
        q: "How do you set up monitoring for a new microservice?",
        a: "1) Instrument app: expose /metrics endpoint (Prometheus client library) with RED metrics — Rate (requests/sec), Errors (rate of failed requests), Duration (latency histogram). 2) Add K8s ServiceMonitor (Prometheus Operator) to scrape the service. 3) Import or build Grafana dashboard: request rate, error rate, p50/p95/p99 latency, pod restarts, memory/CPU. 4) Set alerts: error rate > 1% for 5min = P2, p99 > 1s = P2, pod crash = P1. 5) Add structured logging with correlation IDs. 6) Define SLO in alert rules.",
        level: "medium",
      },
      {
        q: "What is an SLO and how do you define error budgets?",
        a: "SLO (Service Level Objective) is a target reliability metric. Example: 99.9% success rate, p99 latency < 200ms. Error budget = 1 - SLO = 0.1% failures allowed. In 30 days: 0.1% of 2,592,000 seconds = 43.8 minutes of allowed downtime. If budget consumed: freeze new features, focus on reliability. If budget healthy: can take more risks with deployments. Burn rate alerts: if consuming budget at 5x normal rate, alert. This aligns product and ops teams on reliability vs velocity tradeoffs.",
        level: "hard",
      },
      {
        q: "Production alert: p99 latency spiked to 5 seconds. Walk through diagnosis.",
        a: "1) Is it all endpoints or specific ones? Check per-endpoint latency in Grafana. 2) Did a deploy just happen? Correlate with deployment events annotation. 3) Check downstream dependencies: DB query time (Performance Insights), external API calls (traces). 4) Resource saturation: CPU throttling? Memory pressure? Network? 5) Error rate correlation — are requests erroring fast (good) or queuing (bad). 6) Distributed traces (Jaeger): find where time is spent. 7) `kubectl top pods` + logs for the slow service. Classic causes: DB lock, N+1 queries, GC pause, downstream timeout.",
        level: "hard",
      },
      {
        q: "How do you differentiate a noisy alert from a real incident?",
        a: "1) Check duration: brief spike or sustained? Alert only if condition persists > 5min (for: 5m). 2) Check blast radius: one pod, all pods, or all services? 3) Correlate with metrics: is there actual user impact (error rate, failed requests)? CPU spike alone ≠ incident. 4) Check recent deploys, cron jobs, batch processes that run at that time. 5) Implement alert inhibition: if datacenter is down, suppress individual service alerts. 6) Review alert history: if same alert fires weekly with no action, fix it (tune threshold, delete, or turn into ticket). Good alert = actionable + urgent + accurate.",
        level: "medium",
      },
      {
        q: "How does distributed tracing work?",
        a: "Each request gets a unique trace-ID at the entry point (API gateway/frontend). Each service hop creates a span with start/end time, operation name, metadata. Spans carry trace-ID + parent-span-ID in headers (W3C TraceContext standard). All spans are sent to a tracing backend (Jaeger/Tempo). Visualized as a Gantt chart — shows entire request timeline across all services. Essential for finding: which service is slow, which DB query is expensive, where errors originate. OpenTelemetry is the standard SDK for auto-instrumentation.",
        level: "medium",
      },
    ],
  },

  git: {
    title: "Git & Source Control",
    subtitle: "Version control is the backbone of DevOps",
    concepts: [
      {
        name: "Core Concepts",
        points: [
          "Working tree → Index (staging) → Local repo → Remote repo — four areas in Git",
          "git add -p — interactively stage hunks (partial file staging)",
          "git commit --amend — modify last commit (message or content). Never amend pushed commits",
          "git stash push -m 'name' / git stash pop — save/restore work in progress",
          "git reflog — history of HEAD movements. Recover 'lost' commits after reset/rebase",
          "git bisect start; git bisect good v1.0; git bisect bad HEAD — binary search for bug commit",
          "git cherry-pick SHA — apply specific commit to current branch",
          "git shortlog -sn — contributors by commit count. `git log --oneline --graph --all` for visual",
        ],
      },
      {
        name: "Branching Strategies",
        points: [
          "Trunk-Based Development: everyone commits to main/trunk, short-lived feature branches (<2 days)",
          "GitFlow: main, develop, feature/, release/, hotfix/ — complex, good for scheduled releases",
          "GitHub Flow: main + feature branches + PRs. Simple, good for continuous deployment",
          "Conventional Commits: feat:, fix:, chore:, docs: — enables automated changelog + semver bumping",
          "Branch protection rules: require PR reviews, status checks, up-to-date before merge",
          "CODEOWNERS: auto-assign reviewers based on changed files. Enforces team ownership",
          "Merge vs Rebase vs Squash: merge (preserves history), rebase (linear history), squash (one commit per feature)",
          "Keep branches short-lived: long-lived branches = merge conflicts + integration hell",
        ],
      },
      {
        name: "Advanced Operations",
        points: [
          "git rebase -i HEAD~5 — interactive rebase: squash, reorder, edit, drop commits",
          "git reset --soft HEAD~1 — undo commit, keep changes staged",
          "git reset --hard HEAD~1 — DANGER: discard last commit AND changes",
          "git revert SHA — safe undo for pushed commits: creates new commit that undoes changes",
          "git tag -a v1.2.0 -m 'release' — annotated tags for releases. `git push --tags`",
          "git submodule / git subtree — embed other repos. Subtree is simpler, no .gitmodules",
          "git hooks: pre-commit (lint), commit-msg (format), pre-push (tests). Husky for Node.js",
          ".gitattributes: LF vs CRLF normalization, binary file handling, merge drivers",
        ],
      },
    ],
    questions: [
      {
        q: "Accidentally pushed sensitive data to a public repo. What do you do?",
        a: "URGENT — treat as compromised immediately: 1) Rotate/revoke the exposed credentials NOW (before any cleanup). 2) Set repo to private immediately. 3) Remove from history: `git filter-repo --path secrets.txt --invert-paths` (or BFG Repo Cleaner). Force push: `git push --force --all`. 4) GitHub has a secret scanning feature — they may have already notified you. 5) Audit access logs for the credential. 6) Even after removal, assume the secret was already scraped by bots within seconds of exposure. Always rotate first.",
        level: "hard",
      },
      {
        q: "What's the difference between merge, rebase, and squash?",
        a: "Merge: creates a merge commit, preserves full history of both branches. Safest for public branches. Rebase: replays commits from feature branch on top of target branch. Linear history, no merge commit. Rewrites SHA hashes — never rebase public branches. Squash: combines all feature branch commits into one before merging. Clean main branch history, loses granular commit history. Team convention matters most. Many teams: squash merge for features (clean main), merge for releases (preserve history).",
        level: "medium",
      },
      {
        q: "How do you resolve a complex merge conflict?",
        a: "1) `git status` — identify conflicted files. 2) Open each file: <<<HEAD is your changes, ===== divides, >>>branch is incoming. 3) Use a merge tool: `git mergetool` or VS Code's 3-way merge editor. 4) After resolving: `git add resolved-file && git commit`. 5) For complex history conflicts: `git log --merge` to understand divergence. 6) Prevention: keep branches short-lived, `git fetch && git rebase origin/main` frequently. If the conflict is enormous, consider aborting and pairing with the other developer to resolve together.",
        level: "medium",
      },
      {
        q: "How do you enforce code quality in Git workflows?",
        a: "1) pre-commit hooks (Husky + lint-staged): run linter + formatter on staged files only (fast). 2) Branch protection: require 1-2 approved reviews, all CI checks pass, up-to-date with main. 3) CODEOWNERS file: auto-request reviews from domain experts. 4) Conventional commits + commitlint: enforce commit message format. 5) SonarQube/CodeClimate in CI: quality gate blocks merge if coverage drops or complexity increases. 6) Dependabot: auto-PRs for dependency updates.",
        level: "medium",
      },
    ],
  },

  networking: {
    title: "Networking Fundamentals",
    subtitle: "Everything communicates — understand how",
    concepts: [
      {
        name: "TCP/IP & Protocols",
        points: [
          "OSI Model: Physical, Data Link, Network, Transport, Session, Presentation, Application (L1-L7)",
          "TCP: reliable, ordered, connection-oriented (3-way handshake: SYN, SYN-ACK, ACK)",
          "UDP: unreliable, connectionless, faster. DNS, DHCP, video streaming, gaming",
          "HTTP/2: multiplexing (multiple requests per connection), header compression, server push",
          "HTTP/3: built on QUIC (UDP), faster connection setup, no head-of-line blocking",
          "TLS handshake: client hello → server cert → key exchange → symmetric encryption",
          "DNS resolution: local cache → /etc/hosts → resolver → root → TLD → authoritative",
          "CIDR notation: 10.0.0.0/24 = 256 addresses. /16 = 65,536. /8 = 16.7M addresses",
        ],
      },
      {
        name: "Load Balancing & Proxies",
        points: [
          "L4 LB: routes based on IP+port (TCP/UDP). Fast, no HTTP awareness. NLB, HAProxy TCP mode",
          "L7 LB: routes based on HTTP headers, paths, cookies. Can terminate TLS. ALB, nginx, Traefik",
          "Algorithms: round-robin, least connections, IP hash (session stickiness), random",
          "Health checks: LB removes unhealthy backends. Active (probe endpoint) vs passive (monitor errors)",
          "Reverse proxy: sits in front of backend, terminates client connections. nginx, Traefik, Envoy",
          "Forward proxy: client-side proxy, anonymizes client or filters egress. Squid",
          "Connection pooling: reuse TCP connections to backends. Critical for DB connections",
          "Circuit breaker: stop sending to failing backend. Hystrix, Resilience4j, Istio",
        ],
      },
      {
        name: "DNS Deep Dive",
        points: [
          "A record: domain → IPv4. AAAA: domain → IPv6. CNAME: domain → domain (not root)",
          "MX: mail servers with priority. TXT: arbitrary text (SPF, DKIM, domain verification)",
          "NS: authoritative nameservers. SOA: zone metadata, TTL, serial number",
          "TTL: how long resolvers cache the record. Low TTL = faster changes, more DNS queries",
          "Negative caching: NXDOMAIN cached for TTL. Important when fixing DNS misconfigs",
          "Route53 routing: Latency (closest region), Weighted (A/B), Failover, Geolocation",
          "Split-horizon DNS: internal resolvers return private IP, external return public IP",
          "DNSSEC: digitally signed DNS responses. Prevents cache poisoning attacks",
        ],
      },
    ],
    questions: [
      {
        q: "What happens when you type google.com in a browser?",
        a: "1) Browser checks local DNS cache + OS cache + /etc/hosts. 2) DNS query to resolver (ISP or 8.8.8.8). 3) Resolver queries root → .com TLD → google.com authoritative nameserver → returns A record (IP). 4) Browser checks ARP cache/sends ARP for gateway MAC. 5) TCP 3-way handshake to port 443. 6) TLS handshake — certificate verification, key exchange. 7) HTTP GET / with headers (Host, Accept, Cookie). 8) Server processes, returns HTML. 9) Browser parses HTML, fires more DNS/TCP/HTTP for CSS, JS, images. 10) Renders page.",
        level: "medium",
      },
      {
        q: "How does a CDN work and when should you use one?",
        a: "CDN (Content Delivery Network) has edge nodes worldwide. First request: edge fetches from origin, caches response based on Cache-Control headers. Subsequent requests: served from edge without hitting origin. Benefits: lower latency (geographic proximity), reduced origin load, DDoS absorption, TLS termination at edge. Use for: static assets (images, JS, CSS), large file downloads, video streaming. Not for: personalized content (per-user), real-time data, POST/PUT APIs. Cache invalidation is the hard part — use versioned filenames (app.v123.js) instead of relying on invalidation.",
        level: "medium",
      },
      {
        q: "Service A can't connect to Service B. How do you debug?",
        a: "Divide and conquer: 1) DNS: `nslookup service-b` or from inside pod: `nslookup service-b.namespace.svc.cluster.local`. 2) Network reachability: `telnet service-b-ip 8080` or `nc -zv host port`. 3) Service exists: `kubectl get svc service-b`, check endpoints aren't empty. 4) Firewall/NetworkPolicy: `kubectl get networkpolicies -n namespace`. 5) Application listening: `ss -tlnp | grep 8080` on Service B. 6) TLS/cert issues: `openssl s_client -connect host:443`. 7) Trace at network level: `tcpdump -i any host service-b-ip`.",
        level: "hard",
      },
      {
        q: "Explain TCP connection states and why TIME_WAIT matters.",
        a: "After active close, socket enters TIME_WAIT for 2*MSL (usually 60-120s). Purpose: ensure remote peer's delayed packets are absorbed; ensure ACK of FIN was received. Problem: high-traffic servers exhaust ephemeral ports (60k range) if creating thousands of short connections/sec. Fix: `net.ipv4.tw_reuse=1` (reuse TIME_WAIT sockets for new connections), connection pooling (reuse connections), persistent HTTP/2 connections. `ss -s` shows counts. `netstat -an | grep TIME_WAIT | wc -l` — count TIME_WAIT sockets.",
        level: "hard",
      },
    ],
  },

  security: {
    title: "Security & DevSecOps",
    subtitle: "Security is everyone's responsibility",
    concepts: [
      {
        name: "Shift-Left Security",
        points: [
          "SAST (Static Application Security Testing): analyze source code. Semgrep, SonarQube, CodeQL",
          "DAST (Dynamic Application Security Testing): test running app. OWASP ZAP, Burp Suite",
          "SCA (Software Composition Analysis): scan dependencies for CVEs. Snyk, Dependabot, OWASP Dependency-Check",
          "Container scanning: Trivy, Clair, Anchore — scan images for CVEs before pushing to registry",
          "Secret scanning: detect credentials in code/configs. GitLeaks, TruffleHog, GitHub Secret Scanning",
          "IaC scanning: detect misconfigs in Terraform/K8s. Checkov, tfsec, kube-bench, kube-score",
          "SBOM (Software Bill of Materials): inventory of all components. Syft generates, Grype scans",
          "Threat modeling: STRIDE framework — Spoofing, Tampering, Repudiation, Info Disclosure, DoS, EoP",
        ],
      },
      {
        name: "Infrastructure Security",
        points: [
          "Principle of Least Privilege: minimum permissions needed, nothing more. Review quarterly",
          "Zero Trust: verify every request, never trust internal network. 'Never trust, always verify'",
          "Secrets management: Vault, AWS Secrets Manager, SOPS. Never in code/env vars/git",
          "mTLS: mutual TLS — both client and server present certificates. Service mesh implements this",
          "Pod Security: run as non-root, read-only filesystem, drop ALL capabilities, add only needed ones",
          "Network policies: default deny all, explicit allow only. Enforce namespace isolation",
          "Image hardening: use distroless/scratch, no shell, no package manager in final image",
          "CIS Benchmarks: hardening guides for K8s, Docker, Linux, AWS. kube-bench automates K8s checks",
        ],
      },
      {
        name: "Compliance & Audit",
        points: [
          "SOC2, ISO27001, PCI-DSS, HIPAA — common compliance frameworks. Know which applies",
          "Audit logging: CloudTrail (AWS API calls), K8s audit logs, application audit trails",
          "Vulnerability management: CVSS scoring, SLA by severity (Critical=24h, High=7days, Medium=30days)",
          "Penetration testing: regular external pen tests, bug bounty programs",
          "Data classification: public, internal, confidential, restricted. Different controls per level",
          "Encryption in transit (TLS 1.2+) and at rest (AES-256). Manage key rotation",
          "RBAC + PAM: role-based access + Privileged Access Management for production access",
          "Incident response plan: define roles, communication, containment, eradication, recovery steps",
        ],
      },
    ],
    questions: [
      {
        q: "How do you implement security scanning in a CI/CD pipeline?",
        a: "Multi-layer approach: 1) Pre-commit: gitleaks for secret scanning, local SAST. 2) PR/build: SAST (Semgrep), SCA (Snyk/Dependabot) — fail on CRITICAL/HIGH CVEs. 3) Container build: Trivy scan image — fail on unfixed CRITICAL CVEs. 4) Deploy: OPA/Gatekeeper in K8s admission controller — reject images not from approved registry or without security scan results. 5) Runtime: Falco for anomaly detection (unexpected process, file access). Set realistic thresholds — zero CVE tolerance blocks deployment. Target: no critical unfixed CVEs.",
        level: "hard",
      },
      {
        q: "A production secret was accidentally committed to Git. What do you do?",
        a: "1) IMMEDIATELY rotate/revoke the secret — assume it's compromised (bots scan GitHub within seconds). 2) Set repo to private or delete the file if public. 3) Remove from Git history: `git filter-repo` or BFG Repo Cleaner. Force push ALL branches. 4) Check if the secret was used maliciously: review CloudTrail/access logs for unusual API calls. 5) Notify security team — document as security incident. 6) Post-incident: add pre-commit hook (gitleaks), add to .gitignore, enable repo-level secret scanning, train team.",
        level: "hard",
      },
      {
        q: "How do you harden a Kubernetes cluster for production?",
        a: "1) API server: enable RBAC, disable anonymous auth, audit logging. 2) Nodes: CIS Kubernetes Benchmark (kube-bench), OS hardening. 3) Workloads: PodSecurityAdmission Restricted profile (no root, no privilege escalation, read-only FS). 4) Network: default-deny NetworkPolicies, encrypt pod traffic (Cilium/Istio mTLS). 5) Secrets: enable etcd encryption at rest, use External Secrets Operator. 6) Images: policy to only allow images from trusted registries, signed with cosign. 7) Runtime: Falco for threat detection. 8) Regular: kube-bench scans, CVE patching SLA.",
        level: "hard",
      },
      {
        q: "What is the difference between authentication and authorization?",
        a: "Authentication (AuthN): WHO are you? Prove your identity — password, certificate, token, MFA. Authorization (AuthZ): WHAT can you do? Given verified identity, what actions are permitted — RBAC roles, IAM policies, ACLs. Example: you authenticate to AWS with your IAM user credentials (AuthN), then IAM checks if your policy allows s3:GetObject (AuthZ). In K8s: kubeconfig cert authenticates you (AuthN), RBAC Role/ClusterRole determines what API calls you can make (AuthZ). Audit logging captures both: who authenticated and what they were authorized to do.",
        level: "easy",
      },
    ],
  },

  scenarios: {
    title: "Real Production Scenarios",
    subtitle: "War stories & battle-tested responses",
    concepts: [
      {
        name: "Incident Response Playbook",
        points: [
          "Declare incident immediately — 'we have a problem' → everyone focuses on resolution, not RCA",
          "Assign roles: Incident Commander (coordinates), Tech Lead (investigates), Comms (stakeholders)",
          "Log everything in real-time: shared doc, Slack thread, PagerDuty incident timeline",
          "5-minute rule: if you don't have a fix in 5min, escalate. Don't heroically debug alone",
          "Mitigation first, root cause later: rollback deploy, scale up, disable feature — then investigate",
          "External communication: be honest, give regular updates, never promise recovery time you can't guarantee",
          "Blameless postmortem within 48h: what happened, timeline, contributing factors, action items",
          "Action items must be SMART: Specific, Measurable, Assignable, Relevant, Time-bound",
        ],
      },
      {
        name: "Common Production Issues",
        points: [
          "DB connection pool exhausted: connections backing up → service timeout. Fix: increase pool, add PgBouncer, find slow queries holding connections",
          "Memory leak: gradual OOM over hours/days. Fix: rolling restart short-term, fix leak + tune GC long-term",
          "Certificate expiry: TLS cert expired → all HTTPS connections fail. Prevention: automate with cert-manager, alert at 30 days",
          "Disk full: logs unbounded → service crashes, writes fail. Fix: log rotation, increase disk, ship logs off-node",
          "Thundering herd: all instances restart simultaneously → overwhelm downstream. Fix: staggered restarts, circuit breaker, cache warm-up",
          "DNS propagation delay: after infra change, some clients still hitting old IP. Fix: lower TTL 48h before change, verify with dig @8.8.8.8",
          "Clock skew: NTP drift between nodes → JWT expiry issues, log correlation broken. Fix: ensure NTP sync, alert on drift > 1s",
          "Race condition in deployment: two deploys overlap → inconsistent state. Fix: deployment locks, serial deploy pipeline",
        ],
      },
      {
        name: "Capacity Planning",
        points: [
          "Baseline: establish normal traffic patterns. Peak, average, daily/weekly seasonality",
          "Growth modeling: extrapolate 3-6 months out. Traffic * resource per request = infrastructure need",
          "Load testing: k6, Locust, JMeter — simulate peak load before it happens. Find breaking points",
          "Headroom: maintain 30-40% spare capacity. 80% sustained = risk zone",
          "Auto-scaling + load testing = validate HPA kicks in before organic traffic overwhelms you",
          "Chaos engineering: kill random pods/nodes during business hours. Find gaps before incidents",
          "Cost vs availability tradeoff: 99.99% is 10x cost of 99.9%. Align with business requirements",
          "Game days: practice incident response quarterly. Simulate DB failover, region loss, deploy failure",
        ],
      },
    ],
    questions: [
      {
        q: "Production is down. What do you do in the first 5 minutes?",
        a: "Minute 1: Acknowledge alert, join incident channel. Quick check: is it truly down or just monitoring issue? Check status page, try accessing service yourself. Minute 2: Declare incident severity. Assign Incident Commander. Notify on-call for affected services. Minute 3: Check recent changes — deploy in last 2h? Config change? Any AWS/cloud provider incidents? Minute 4: Check key metrics — error rate, latency, pod restarts, node status. Minute 5: If deploy is suspected cause → rollback immediately (don't investigate, just rollback). If not obvious → escalate, bring in more eyes. Rule: restore service first, investigate second.",
        level: "hard",
      },
      {
        q: "You deployed a new feature and error rate spiked to 15%. What do you do?",
        a: "Immediate: rollback the deploy — `kubectl rollout undo deployment/myapp` or Helm rollback. Verify error rate drops. If rollback doesn't help, the issue predates the deploy — investigate DB, infrastructure. Post-rollback: examine logs for the specific errors. Was it a new code path? Bad config? DB migration? Root cause analysis: reproduce in staging. Fix → test → redeploy with feature flag so you can disable without deployment. Prevention: canary deployments (5% traffic first), monitor error rate for 10min before full rollout.",
        level: "hard",
      },
      {
        q: "How would you migrate a monolith to microservices?",
        a: "Strangler Fig pattern — don't rewrite, extract incrementally: 1) Identify bounded contexts (domain boundaries). 2) Extract highest-value, most-changed, or most-scaled-independently module first. 3) New service deployed alongside monolith, monolith calls new service or routes traffic via API gateway. 4) Gradually shift traffic 0% → 10% → 100% to new service. 5) Delete monolith code when confident. Key practices: API contracts first, shared-nothing databases per service, distributed tracing from day 1, async events via message queue for inter-service communication. Timeline: 18-24 months for a medium monolith.",
        level: "hard",
      },
      {
        q: "Your Kubernetes nodes are running at 90% CPU. What's your response?",
        a: "Immediate triage: 1) `kubectl top nodes` — which nodes? All or specific? 2) `kubectl top pods -A --sort-by=cpu` — find the CPU hog. 3) Is HPA already scaling? Check `kubectl get hpa`. 4) Is Cluster Autoscaler adding nodes? Check CA logs. Immediate relief: cordon noisy node, reschedule big pods elsewhere. If a pod is runaway: check for CPU limits (if none set, it can consume all). Medium-term: set resource requests/limits on all workloads, tune HPA, right-size. Long-term: add more nodes (Cluster Autoscaler), optimize the CPU-heavy workload code.",
        level: "hard",
      },
      {
        q: "How do you design for disaster recovery?",
        a: "Define RTO/RPO with stakeholders first — drives all technical decisions. Multi-region active-passive: primary region handles all traffic, secondary warm standby ready to promote. Data: S3 cross-region replication, RDS automated backups to S3 + cross-region copy, DynamoDB global tables. DNS: Route53 health checks + failover records. IaC: entire infra defined in Terraform — can rebuild in new region in 30min. Runbook: documented, tested DR procedure. Test quarterly: simulate region failure, measure actual RTO. Common target: RPO=1h, RTO=4h for most production systems.",
        level: "hard",
      },
    ],
  },

  behavioral: {
    title: "Behavioral & Soft Skills",
    subtitle: "How you work is as important as what you know",
    concepts: [
      {
        name: "STAR Method Framework",
        points: [
          "Situation: set the context — team size, company, project scope, constraints",
          "Task: your specific responsibility in this situation — what were you asked to do?",
          "Action: what YOU specifically did — use 'I', not 'we'. Be specific about your decisions",
          "Result: quantified outcome — '40% faster deployments', 'zero downtime', 'saved $50K/month'",
          "Keep each story to 2-3 minutes. Practice out loud, not just in your head",
          "Prepare 5-7 versatile stories that can answer multiple question types",
          "Be honest about failures — interviewers value self-awareness and learning over perfection",
          "Connect past experience to the role you're interviewing for",
        ],
      },
      {
        name: "Common Themes to Prepare",
        points: [
          "Handling production incidents: your incident response, what you learned",
          "Disagreeing with a team decision: how you handled it, outcome",
          "Learning a new technology quickly under pressure",
          "Improving a process: what was broken, what you changed, measured impact",
          "Working with difficult stakeholders or cross-functional teams",
          "Time when you made a mistake and how you handled it",
          "Prioritizing multiple urgent tasks simultaneously",
          "Mentoring a junior team member or being mentored",
        ],
      },
    ],
    questions: [
      {
        q: "Tell me about a time you improved a deployment process.",
        a: "STAR example: Situation — manual deployments took 2 hours, required senior engineer, had caused 3 outages in 6 months. Task — lead CI/CD modernization. Action — I assessed pain points, proposed GitHub Actions + ArgoCD, wrote the pipeline, migrated one service as proof-of-concept, got team buy-in, documented runbooks, trained the team over 2 weeks. Result — deployment time dropped from 2h to 8 minutes, fully automated, any engineer could deploy, zero deployment-caused incidents in the 6 months following. Adapt this framework to YOUR actual experience.",
        level: "medium",
      },
      {
        q: "Describe a production outage you were involved in.",
        a: "Structure: 1) What was the service and business impact (concrete: '30 minutes, 10K users affected, $X revenue'). 2) Your specific role (on-call, IC, debugging). 3) How you diagnosed — tools, process, timeline. 4) Mitigation vs root cause resolution. 5) Postmortem findings — 2-3 contributing factors. 6) Preventive changes you implemented after. Tip: show systematic thinking (not panic), communication (kept stakeholders updated), and learning (what changed after). Interviewers want to see you handle failure professionally.",
        level: "medium",
      },
      {
        q: "How do you stay current with DevOps trends?",
        a: "Honest, specific answer beats generic: specific blogs (Last Week in AWS, The New Stack), CNCF project updates, KubeCon talks on YouTube, Hacker News for tech news. Side projects: set up a home lab cluster, try new tools in personal projects before advocating at work. Community: local Kubernetes/DevOps meetups, CNCF Slack. Certifications studied for (CKA, AWS SAA, Terraform Associate) force deep learning. Reading: 'Site Reliability Engineering' (Google SRE book), 'The Phoenix Project'. Key: show genuine curiosity, not just checking boxes.",
        level: "easy",
      },
      {
        q: "Where do you see yourself in 3 years?",
        a: "For a 1-2 year DevOps engineer: 'I want to deepen my expertise in cloud-native infrastructure — become proficient with the full stack from infrastructure (Terraform, AWS) through orchestration (Kubernetes) to observability. I'd like to take on more ownership of platform reliability, work toward senior/lead DevOps engineer, and eventually help shape the infrastructure strategy of the team. I'm also interested in the SRE direction — applying software engineering rigor to reliability problems.' Tailor to the company's stack and growth trajectory.",
        level: "easy",
      },
      {
        q: "You disagree with a senior engineer's architectural decision. What do you do?",
        a: "1) First, make sure I fully understand their reasoning — ask questions, not challenges. Maybe I'm missing context. 2) If I still disagree, prepare a written comparison: their approach vs my proposal, pros/cons, risk analysis. 3) Raise it privately first — 'I've been thinking about X, can we talk through my concerns?' Not in a public meeting where defensiveness kicks in. 4) If still unresolved, suggest a time-boxed proof of concept or bring a third party. 5) Once a decision is made, commit to it fully regardless of who 'won'. Disagree and commit — can't execute half-heartedly.",
        level: "medium",
      },
      {
        q: "What's your approach when you don't know the answer to a technical question?",
        a: "Be honest — never bluff. 'I haven't worked with X directly, but from what I know about related technology Y...' shows reasoning ability. Describe your approach to learn it: 'I'd start with the official docs, then look for a hands-on tutorial and build a small proof-of-concept.' If it's important: 'That's a gap in my knowledge I'd prioritize — can you tell me more about how it's used in your stack?' Interviewers value intellectual honesty and a learning mindset far more than someone who pretends to know everything. The worst answer is a confident wrong answer.",
        level: "easy",
      },
    ],
  },
};

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

const levelColors = { easy: "#10B981", medium: "#F59E0B", hard: "#EF4444" };
const levelLabels = { easy: "Easy", medium: "Medium", hard: "Hard" };

function Badge({ level }) {
  return (
    <span style={{
      background: `${levelColors[level]}20`,
      color: levelColors[level],
      border: `1px solid ${levelColors[level]}40`,
      borderRadius: 6,
      padding: "2px 8px",
      fontSize: 10,
      fontFamily: "JetBrains Mono, monospace",
      fontWeight: 700,
      letterSpacing: "0.06em",
      textTransform: "uppercase",
      flexShrink: 0,
    }}>{levelLabels[level]}</span>
  );
}

function QuestionCard({ q, a, level, idx }) {
  const [open, setOpen] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [studied, setStudied] = useState(false);
  return (
    <div style={{
      background: open ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.02)",
      border: `1px solid ${open ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.06)"}`,
      borderLeft: `3px solid ${levelColors[level]}`,
      borderRadius: 10,
      marginBottom: 8,
      overflow: "hidden",
      transition: "all 0.2s ease",
    }}>
      <div
        onClick={() => setOpen(v => !v)}
        style={{
          padding: "12px 14px",
          cursor: "pointer",
          display: "flex",
          alignItems: "flex-start",
          gap: 10,
        }}
      >
        <span style={{ color: "rgba(255,255,255,0.2)", fontFamily: "monospace", fontSize: 11, paddingTop: 2, flexShrink: 0 }}>Q{idx + 1}</span>
        <span style={{ flex: 1, fontSize: 13.5, lineHeight: 1.5, color: open ? "#fff" : "rgba(255,255,255,0.8)", fontWeight: 500 }}>{q}</span>
        <div style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }}>
          <Badge level={level} />
          <span style={{ color: "rgba(255,255,255,0.3)", fontSize: 12 }}>{open ? "▾" : "▸"}</span>
        </div>
      </div>
      {open && (
        <div style={{ padding: "0 14px 14px 36px" }}>
          <div style={{
            background: "rgba(0,0,0,0.3)",
            borderRadius: 8,
            padding: "12px 14px",
            fontSize: 13,
            lineHeight: 1.7,
            color: "rgba(255,255,255,0.75)",
            whiteSpace: "pre-wrap",
            fontFamily: a.startsWith("```") ? "JetBrains Mono, monospace" : "inherit",
          }}>{a}</div>
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <button onClick={() => setStudied(v => !v)} style={{
              background: studied ? "#10B98120" : "transparent",
              border: `1px solid ${studied ? "#10B981" : "rgba(255,255,255,0.1)"}`,
              borderRadius: 6, padding: "4px 10px",
              color: studied ? "#10B981" : "rgba(255,255,255,0.4)",
              fontSize: 11, cursor: "pointer", fontFamily: "inherit",
              transition: "all 0.2s",
            }}>{studied ? "✓ Got it" : "Mark studied"}</button>
            <button onClick={() => setBookmarked(v => !v)} style={{
              background: bookmarked ? "#F59E0B20" : "transparent",
              border: `1px solid ${bookmarked ? "#F59E0B" : "rgba(255,255,255,0.1)"}`,
              borderRadius: 6, padding: "4px 10px",
              color: bookmarked ? "#F59E0B" : "rgba(255,255,255,0.4)",
              fontSize: 11, cursor: "pointer", fontFamily: "inherit",
              transition: "all 0.2s",
            }}>{bookmarked ? "★ Bookmarked" : "☆ Bookmark"}</button>
          </div>
        </div>
      )}
    </div>
  );
}

function ConceptCard({ concept, color }) {
  const [open, setOpen] = useState(true);
  return (
    <div style={{
      background: "rgba(255,255,255,0.02)",
      border: "1px solid rgba(255,255,255,0.07)",
      borderRadius: 12,
      marginBottom: 12,
      overflow: "hidden",
    }}>
      <div
        onClick={() => setOpen(v => !v)}
        style={{
          padding: "11px 16px",
          cursor: "pointer",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: open ? `${color}10` : "transparent",
          borderBottom: open ? "1px solid rgba(255,255,255,0.06)" : "none",
        }}
      >
        <span style={{ fontWeight: 600, fontSize: 13.5, color: open ? "#fff" : "rgba(255,255,255,0.6)" }}>
          <span style={{ color, marginRight: 8, fontSize: 11 }}>◆</span>
          {concept.name}
        </span>
        <span style={{ color: "rgba(255,255,255,0.3)", fontSize: 12 }}>{open ? "▾" : "▸"}</span>
      </div>
      {open && (
        <div style={{ padding: "10px 16px" }}>
          {concept.points.map((p, i) => (
            <div key={i} style={{ display: "flex", gap: 8, marginBottom: 7, fontSize: 12.5, lineHeight: 1.6 }}>
              <span style={{ color: "rgba(255,255,255,0.2)", flexShrink: 0, fontFamily: "monospace", fontSize: 11, paddingTop: 2 }}>{String(i + 1).padStart(2, "0")}</span>
              <span style={{ color: "rgba(255,255,255,0.7)" }}>{p}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

export default function DevOpsPrep() {
  const [activeSection, setActiveSection] = useState("linux");
  const [activeTab, setActiveTab] = useState("concepts"); // concepts | questions
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [filter, setFilter] = useState("all"); // all | easy | medium | hard
  const contentRef = useRef();

  const section = CONTENT[activeSection];
  const sectionMeta = SECTIONS.find(s => s.id === activeSection);

  useEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = 0;
  }, [activeSection, activeTab]);

  const filteredQuestions = section.questions.filter(q => {
    const matchLevel = filter === "all" || q.level === filter;
    const matchSearch = !search || q.q.toLowerCase().includes(search.toLowerCase()) || q.a.toLowerCase().includes(search.toLowerCase());
    return matchLevel && matchSearch;
  });

  const totalQ = SECTIONS.reduce((acc, s) => acc + (CONTENT[s.id]?.questions?.length || 0), 0);
  const totalC = SECTIONS.reduce((acc, s) => acc + (CONTENT[s.id]?.concepts?.length || 0), 0);

  return (
    <div style={{
      height: "100vh",
      display: "flex",
      flexDirection: "column",
      background: "#070A10",
      color: "#E2E8F4",
      fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif",
      overflow: "hidden",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&family=JetBrains+Mono:wght@400;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
        .nav-item { transition: all 0.15s ease; }
        .nav-item:hover { background: rgba(255,255,255,0.05) !important; }
        .tab-btn { transition: all 0.15s ease; }
        .tab-btn:hover { background: rgba(255,255,255,0.05) !important; }
        input::placeholder { color: rgba(255,255,255,0.2); }
        input:focus { outline: none; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        .fade-in { animation: fadeUp 0.25s ease forwards; }
      `}</style>

      {/* ── TOP NAV ── */}
      <header style={{
        background: "rgba(7,10,16,0.98)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255,255,255,0.07)",
        padding: "0 20px",
        height: 52,
        display: "flex",
        alignItems: "center",
        gap: 16,
        flexShrink: 0,
        zIndex: 100,
      }}>
        <button
          onClick={() => setSidebarOpen(v => !v)}
          style={{ background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: 18, padding: "4px 6px", borderRadius: 6 }}
        >☰</button>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 8,
            background: `linear-gradient(135deg, ${sectionMeta.color}, ${sectionMeta.color}88)`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 14, transition: "all 0.3s",
          }}>{sectionMeta.icon}</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, lineHeight: 1.1 }}>DevOps Interview Prep</div>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", fontFamily: "JetBrains Mono, monospace" }}>1–2 YRS EXPERIENCE · PRODUCTION LEVEL</div>
          </div>
        </div>

        <div style={{
          marginLeft: "auto",
          display: "flex",
          alignItems: "center",
          gap: 16,
        }}>
          {/* Search */}
          <div style={{
            display: "flex", alignItems: "center", gap: 6,
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.09)",
            borderRadius: 8,
            padding: "5px 10px",
          }}>
            <span style={{ color: "rgba(255,255,255,0.25)", fontSize: 13 }}>🔍</span>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search questions…"
              style={{
                background: "none", border: "none", color: "#E2E8F4",
                fontSize: 12, width: 160, fontFamily: "inherit",
              }}
            />
            {search && <button onClick={() => setSearch("")} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.3)", cursor: "pointer", fontSize: 12 }}>✕</button>}
          </div>

          {/* Stats */}
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 16, fontWeight: 700, color: sectionMeta.color, lineHeight: 1 }}>{totalQ}</div>
              <div style={{ fontSize: 9, color: "rgba(255,255,255,0.25)", letterSpacing: "0.06em" }}>QUESTIONS</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 16, fontWeight: 700, color: "#A78BFA", lineHeight: 1 }}>{totalC}</div>
              <div style={{ fontSize: 9, color: "rgba(255,255,255,0.25)", letterSpacing: "0.06em" }}>CONCEPTS</div>
            </div>
          </div>
        </div>
      </header>

      {/* ── BODY ── */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>

        {/* ── SIDEBAR ── */}
        <aside style={{
          width: sidebarOpen ? 220 : 0,
          minWidth: sidebarOpen ? 220 : 0,
          background: "rgba(255,255,255,0.015)",
          borderRight: "1px solid rgba(255,255,255,0.07)",
          overflowY: "auto",
          overflowX: "hidden",
          transition: "all 0.25s ease",
          flexShrink: 0,
        }}>
          <div style={{ padding: "12px 0", whiteSpace: "nowrap" }}>
            <div style={{ padding: "4px 16px 8px", fontFamily: "JetBrains Mono, monospace", fontSize: 9, color: "rgba(255,255,255,0.2)", letterSpacing: "0.12em" }}>TOPICS</div>
            {SECTIONS.map(s => {
              const active = s.id === activeSection;
              const qCount = CONTENT[s.id]?.questions?.length || 0;
              return (
                <button key={s.id} className="nav-item"
                  onClick={() => { setActiveSection(s.id); setSearch(""); setFilter("all"); setActiveTab("concepts"); }}
                  style={{
                    width: "100%", background: active ? `${s.color}15` : "transparent",
                    border: "none", borderLeft: `3px solid ${active ? s.color : "transparent"}`,
                    color: active ? "#fff" : "rgba(255,255,255,0.5)",
                    padding: "9px 14px",
                    cursor: "pointer",
                    display: "flex", alignItems: "center", gap: 9,
                    textAlign: "left",
                    fontFamily: "inherit",
                    fontSize: 13,
                    fontWeight: active ? 600 : 400,
                  }}>
                  <span style={{ fontSize: 15, flexShrink: 0 }}>{s.icon}</span>
                  <span style={{ flex: 1 }}>{s.label}</span>
                  <span style={{
                    background: active ? `${s.color}30` : "rgba(255,255,255,0.06)",
                    color: active ? s.color : "rgba(255,255,255,0.25)",
                    borderRadius: 4, padding: "1px 5px",
                    fontFamily: "JetBrains Mono, monospace", fontSize: 10, fontWeight: 700,
                  }}>{qCount}</span>
                </button>
              );
            })}

            <div style={{ padding: "16px 16px 6px", fontFamily: "JetBrains Mono, monospace", fontSize: 9, color: "rgba(255,255,255,0.2)", letterSpacing: "0.12em", marginTop: 4 }}>RESOURCES</div>
            {[
              { label: "CKA Exam", href: "#", icon: "📜" },
              { label: "AWS SAA-C03", href: "#", icon: "☁️" },
              { label: "Terraform Assoc", href: "#", icon: "🏗️" },
              { label: "Google SRE Book", href: "#", icon: "📚" },
              { label: "CNCF Landscape", href: "#", icon: "🗺️" },
            ].map((r, i) => (
              <div key={i} style={{
                padding: "7px 14px",
                display: "flex", alignItems: "center", gap: 8,
                fontSize: 12, color: "rgba(255,255,255,0.35)",
              }}>
                <span>{r.icon}</span>
                <span>{r.label}</span>
              </div>
            ))}
          </div>
        </aside>

        {/* ── MAIN CONTENT ── */}
        <main ref={contentRef} style={{ flex: 1, overflowY: "auto", padding: "24px 28px" }}>
          <div className="fade-in" key={activeSection}>

            {/* Section header */}
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
                <span style={{ fontSize: 30 }}>{sectionMeta.icon}</span>
                <div>
                  <h1 style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.1 }}>{section.title}</h1>
                  <p style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", marginTop: 3 }}>{section.subtitle}</p>
                </div>
              </div>

              {/* Tab bar + filters */}
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
                {["concepts", "questions"].map(tab => (
                  <button key={tab} className="tab-btn"
                    onClick={() => setActiveTab(tab)}
                    style={{
                      background: activeTab === tab ? `${sectionMeta.color}20` : "rgba(255,255,255,0.04)",
                      border: `1px solid ${activeTab === tab ? sectionMeta.color + "50" : "rgba(255,255,255,0.08)"}`,
                      borderRadius: 8,
                      padding: "6px 14px",
                      color: activeTab === tab ? sectionMeta.color : "rgba(255,255,255,0.4)",
                      cursor: "pointer",
                      fontSize: 12,
                      fontWeight: activeTab === tab ? 600 : 400,
                      fontFamily: "inherit",
                      textTransform: "capitalize",
                    }}>
                    {tab === "concepts" ? `📖 Concepts (${section.concepts.length})` : `❓ Interview Questions (${section.questions.length})`}
                  </button>
                ))}

                {activeTab === "questions" && (
                  <div style={{ display: "flex", gap: 6, marginLeft: 4 }}>
                    {["all", "easy", "medium", "hard"].map(f => (
                      <button key={f} onClick={() => setFilter(f)} style={{
                        background: filter === f ? `${levelColors[f] || sectionMeta.color}20` : "transparent",
                        border: `1px solid ${filter === f ? (levelColors[f] || sectionMeta.color) : "rgba(255,255,255,0.08)"}`,
                        borderRadius: 6, padding: "4px 10px",
                        color: filter === f ? (levelColors[f] || "#fff") : "rgba(255,255,255,0.35)",
                        fontSize: 11, cursor: "pointer", fontFamily: "JetBrains Mono, monospace",
                        textTransform: "uppercase", letterSpacing: "0.05em",
                        transition: "all 0.15s",
                      }}>{f}</button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Concepts tab */}
            {activeTab === "concepts" && (
              <div className="fade-in">
                {section.concepts.map((c, i) => (
                  <ConceptCard key={i} concept={c} color={sectionMeta.color} />
                ))}

                {/* Quick reference cheat sheet style summary */}
                <div style={{
                  marginTop: 16,
                  background: `${sectionMeta.color}08`,
                  border: `1px solid ${sectionMeta.color}25`,
                  borderRadius: 12,
                  padding: "16px 20px",
                }}>
                  <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 9, color: sectionMeta.color, letterSpacing: "0.12em", marginBottom: 8 }}>💡 INTERVIEW TIP FOR THIS TOPIC</div>
                  <div style={{ fontSize: 13, lineHeight: 1.7, color: "rgba(255,255,255,0.7)" }}>
                    {activeSection === "linux" && "Interviewers often test Linux with scenario-based questions ('server is slow, walk me through it'). Practice the systematic approach: CPU → Memory → Disk I/O → Network. Know the commands cold — stumbling on basics signals inexperience."}
                    {activeSection === "docker" && "Multi-stage builds and image optimization are popular questions. Be ready to write a Dockerfile from scratch. Security (non-root user, no secrets in ENV) shows production maturity."}
                    {activeSection === "kubernetes" && "K8s questions often start broad ('how does a pod get scheduled') and go deep. Practice the end-to-end flow. CrashLoopBackOff debugging is almost always asked. Know the difference between readiness and liveness probes cold."}
                    {activeSection === "cicd" && "Show you understand the WHY — fast feedback loops, immutable artifacts, shift-left security. Describe a real pipeline you built. Know at least one tool (GitHub Actions/GitLab CI/Jenkins) deeply."}
                    {activeSection === "terraform" && "State management and the count vs for_each distinction are very common. Be honest if you haven't used workspaces vs separate dirs — explain your reasoning. Drift detection and how to handle it shows production experience."}
                    {activeSection === "aws" && "Networking questions (VPC, subnets, security groups) trip up many candidates. Draw the architecture mentally. IRSA vs instance profiles shows you understand least-privilege at a granular level."}
                    {activeSection === "monitoring" && "SLO/SLI/error budget questions are very common at companies with SRE culture. Know the Four Golden Signals. Describe an alert you set up and why you chose those thresholds."}
                    {activeSection === "git" && "Git questions are often underestimated. rebasing, merge strategies, and the force-push-on-public-branch anti-pattern come up often. The 'accidentally pushed a secret' scenario is almost guaranteed."}
                    {activeSection === "networking" && "'What happens when you type google.com' is a classic. Practice walking through it smoothly at every OSI layer. For DevOps: focus on TCP, DNS, TLS, and load balancing — less on L2/L3."}
                    {activeSection === "security" && "DevSecOps is increasingly expected even at 1-2 years. Know your scanning tools, how to handle secrets, and the principle of least privilege deeply. Show you think about security proactively, not reactively."}
                    {activeSection === "scenarios" && "These questions reveal production experience more than any trivia. Have 2-3 real incident stories ready. Interviewers want to see: systematic thinking, calm under pressure, communication, and learning from failures."}
                    {activeSection === "behavioral" && "Prepare 5-7 STAR stories that you can adapt. Practice them out loud — they sound completely different in your head vs speaking. Quantify every result you can."}
                  </div>
                </div>
              </div>
            )}

            {/* Questions tab */}
            {activeTab === "questions" && (
              <div className="fade-in">
                {search && (
                  <div style={{ marginBottom: 12, fontSize: 12, color: "rgba(255,255,255,0.35)" }}>
                    Showing {filteredQuestions.length} result{filteredQuestions.length !== 1 ? "s" : ""} for "{search}"
                  </div>
                )}
                {filteredQuestions.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "60px 20px", color: "rgba(255,255,255,0.25)", fontSize: 14 }}>
                    No questions match your filter. Try adjusting the level or search.
                  </div>
                ) : (
                  filteredQuestions.map((q, i) => <QuestionCard key={i} {...q} idx={i} />)
                )}
              </div>
            )}
          </div>
        </main>

        {/* ── RIGHT PANEL: Quick Nav ── */}
        <aside style={{
          width: 200,
          background: "rgba(255,255,255,0.012)",
          borderLeft: "1px solid rgba(255,255,255,0.06)",
          overflowY: "auto",
          flexShrink: 0,
          padding: "16px 0",
          display: "flex",
          flexDirection: "column",
          gap: 0,
        }}>
          <div style={{ padding: "0 14px 10px", fontFamily: "JetBrains Mono, monospace", fontSize: 9, color: "rgba(255,255,255,0.2)", letterSpacing: "0.12em" }}>ALL SECTIONS</div>
          {SECTIONS.map(s => {
            const active = s.id === activeSection;
            const qCount = CONTENT[s.id]?.questions?.length || 0;
            const easyCount = CONTENT[s.id]?.questions?.filter(q => q.level === "easy").length || 0;
            const hardCount = CONTENT[s.id]?.questions?.filter(q => q.level === "hard").length || 0;
            return (
              <button key={s.id}
                onClick={() => { setActiveSection(s.id); setActiveTab("questions"); setSearch(""); setFilter("all"); }}
                style={{
                  background: active ? `${s.color}12` : "transparent",
                  border: "none", borderLeft: `2px solid ${active ? s.color : "transparent"}`,
                  padding: "8px 14px",
                  cursor: "pointer",
                  textAlign: "left",
                  color: active ? "#fff" : "rgba(255,255,255,0.45)",
                  fontSize: 12,
                  fontFamily: "inherit",
                  transition: "all 0.15s",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}>
                <span style={{ fontSize: 13 }}>{s.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: active ? 600 : 400, fontSize: 12 }}>{s.label}</div>
                  <div style={{ fontSize: 10, color: "rgba(255,255,255,0.2)", display: "flex", gap: 4, marginTop: 1 }}>
                    <span style={{ color: "#10B981" }}>●{easyCount}</span>
                    <span style={{ color: "#EF4444" }}>●{hardCount}</span>
                    <span>{qCount}q</span>
                  </div>
                </div>
              </button>
            );
          })}

          <div style={{ padding: "16px 14px 8px", fontFamily: "JetBrains Mono, monospace", fontSize: 9, color: "rgba(255,255,255,0.2)", letterSpacing: "0.12em", marginTop: 8 }}>STUDY TIPS</div>
          {[
            "Practice answers out loud",
            "Know 1 tool deeply per domain",
            "Prepare real incident stories",
            "Quantify all results",
            "Ask good questions at end",
          ].map((tip, i) => (
            <div key={i} style={{ padding: "5px 14px", fontSize: 11, color: "rgba(255,255,255,0.3)", lineHeight: 1.4, display: "flex", gap: 6 }}>
              <span style={{ color: "#F59E0B", flexShrink: 0 }}>→</span>
              <span>{tip}</span>
            </div>
          ))}

          <div style={{ flex: 1 }} />

          <div style={{
            margin: "16px 14px 0",
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: 8,
            padding: "10px 12px",
          }}>
            <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 9, color: "rgba(255,255,255,0.2)", letterSpacing: "0.1em", marginBottom: 6 }}>LEVEL KEY</div>
            {Object.entries(levelColors).map(([l, c]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4, fontSize: 11 }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: c, flexShrink: 0 }} />
                <span style={{ color: "rgba(255,255,255,0.4)", textTransform: "capitalize" }}>{l}</span>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
