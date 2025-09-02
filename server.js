const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3001;

// ข้อมูล Agent (Database bruh)
let agents = [
    {
        code: "A001",
        name: "Thanit",
        status: "Available",
        loginTime: new Date()
    },
    {
        code: "A002",
        name: "Alex",
        status: "Wrap Up",
        loginTime: new Date()
    },
    {
        code: "A003",
        name: "Jeny",
        status: "Active",
        loginTime: new Date()
    },
];

// Middleware: เพิ่มความสามารถในการอ่าน JSON จาก request body
app.use(express.json());

// Middleware: เพิ่มความสามารถในการจัดการ CORS
app.use(cors());

// Route GET สำหรับหน้าแรก
app.get('/', (req, res) => {
    res.send(`Hello Agent Wallboard!`);
});

// Route GET สำหรับ Health Check
app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString()
    });
});

// Route GET สำหรับดึงข้อมูล Agent ทั้งหมด
app.get('/api/agents', (req, res) => {
    res.json({
        success: true,
        data: agents,
        count: agents.length,
        timestamp: new Date().toISOString()
    });
});

// Route GET สำหรับนับจำนวน Agent ทั้งหมด
app.get('/api/agents/count', (req, res) => {
    res.json({
        success: true,
        count: agents.length,
        timestamp: new Date().toISOString()
    });
});

// Route PATCH สำหรับเปลี่ยนสถานะ Agent
app.patch('/api/agents/:code/status', (req, res) => {
    const agentCode = req.params.code;
    const newStatus = req.body.status;
    const agent = agents.find(a => a.code === agentCode);

    if (!agent) {
        return res.status(404).json({
            success: false,
            error: "Agent not found"
        });
    }

    const validStatuses = ["Available", "Active", "Wrap Up", "Not Ready", "Offline"];
    if (!validStatuses.includes(newStatus)) {
        return res.status(400).json({
            success: false,
            error: "Invalid status",
            validStatuses: validStatuses
        });
    }

    const oldStatus = agent.status;
    console.log(`[${new Date().toISOString()}] Agent ${agentCode}: ${oldStatus} → ${newStatus}`);

    agent.status = newStatus;
    agent.lastStatusChange = new Date();

    res.json({
        success: true,
        message: `Agent ${agentCode} status changed from ${oldStatus} to ${newStatus}`,
        data: agent
    });
});

// API สำหรับ Dashboard Statistics
app.get('/api/dashboard/stats', (req, res) => {
    const totalAgents = agents.length;

    const statusBreakdown = {
        "Available": agents.filter(a => a.status === "Available").length,
        "Active": agents.filter(a => a.status === "Active").length,
        "Wrap Up": agents.filter(a => a.status === "Wrap Up").length,
        "Not Ready": agents.filter(a => a.status === "Not Ready").length,
        "Offline": agents.filter(a => a.status === "Offline").length
    };

    const calculatePercent = (count) => {
        return totalAgents > 0 ? Math.round((count / totalAgents) * 100) : 0;
    };

    const data = {
        total: totalAgents,
        statusBreakdown: {
            "available": { count: statusBreakdown.Available, percent: calculatePercent(statusBreakdown.Available) },
            "active": { count: statusBreakdown.Active, percent: calculatePercent(statusBreakdown.Active) },
            "wrapUp": { count: statusBreakdown["Wrap Up"], percent: calculatePercent(statusBreakdown["Wrap Up"]) },
            "notReady": { count: statusBreakdown["Not Ready"], percent: calculatePercent(statusBreakdown["Not Ready"]) },
            "offline": { count: statusBreakdown.Offline, percent: calculatePercent(statusBreakdown.Offline) }
        },
        timestamp: new Date().toISOString()
    };

    res.json({ success: true, data });
});

// API สำหรับ Agent Login
app.post('/api/agents/:code/login', (req, res) => {
    const agentCode = req.params.code;
    const { name } = req.body;

    let agent = agents.find(a => a.code === agentCode);

    if (agent) {
        agent.status = "Available";
        agent.loginTime = new Date();
        console.log(`Agent ${agentCode} logged in.`);
    } else {
        agent = {
            code: agentCode,
            name: name,
            status: "Available",
            loginTime: new Date()
        };
        agents.push(agent);
        console.log(`New agent ${agentCode} created and logged in.`);
    }

    res.json({ success: true, message: `Agent ${agentCode} logged in.`, data: agent });
});

// API สำหรับ Agent Logout
app.post('/api/agents/:code/logout', (req, res) => {
    const agentCode = req.params.code;
    const agent = agents.find(a => a.code === agentCode);

    if (!agent) {
        return res.status(404).json({ success: false, error: "Agent not found." });
    }

    agent.status = "Offline";
    delete agent.loginTime;
    console.log(`Agent ${agentCode} logged out.`);

    res.json({ success: true, message: `Agent ${agentCode} logged out.`, data: agent });
});


// เริ่มต้น Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
