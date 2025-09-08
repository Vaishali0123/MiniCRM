"use client";
import React, { useState, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "react-query";

import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import { Badge } from "../../components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "../../components/ui/dialog";

import {
  Home,
  Users,
  Target,
  CheckSquare,
  BarChart3,
  Settings,
  Plus,
  Search,
  Bell,
  Calendar,
  Phone,
  Mail,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  DollarSign,
  X,
  ChevronDown,
  User,
  Loader2,
  CheckCircle,
  Circle,
  AlertCircle,
} from "lucide-react";
import {
  useContacts,
  useTasks,
  useDashboardStats,
  useCreateContact,
  useCreateTask,
  useDeleteContact,
  useDeleteTask,
  useUpdateContact,
  useUpdateTask,
} from "../../hooks/useAPI";
import { useToast } from "../../hooks/use-toast";
import axios from "axios";
import jsPDF from "jspdf";

const API = "https://mini-crm-backend-nine.vercel.app";

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 2,
      staleTime: 5 * 60 * 1000,
    },
  },
});

// Types - Using STRING IDs for MongoDB ObjectIds
type ActiveTab =
  | "dashboard"
  | "contacts"
  | "pipeline"
  | "tasks"
  | "reports"
  | "settings";
type ContactStatus = "New" | "In Progress" | "Negotiation" | "Won" | "Lost";
type TaskPriority = "low" | "medium" | "high";

interface Contact {
  id: string; // STRING ID for MongoDB
  name: string;
  company?: string;
  email: string;
  phone?: string;
  status: ContactStatus;
  tags?: string[];
  value?: number;
  lastContact?: string;
  notes?: Array<{
    id?: string;
    text: string;
    author: string;
    date: string;
  }>;
}

interface Task {
  id: string;
  title: string;
  description: string;
  status: "pending" | "in-progress" | "completed";
  priority: "low" | "medium" | "high";
  dueDate: string;
  timeSpent: number;
  createdAt: string;
}

interface FormProps {
  onClose: () => void;
}

interface ContactDetailProps {
  contact: Contact;
  onClose: () => void;
}

const CRMAppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>("dashboard");
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [showContactForm, setShowContactForm] = useState<boolean>(false);
  const [showTaskForm, setShowTaskForm] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  // API hooks
  const {
    data: contactsData,
    isLoading: contactsLoading,
    error: contactsError,
  } = useContacts({
    q: searchQuery || undefined,
    status:
      filterStatus !== "all" ? (filterStatus as ContactStatus) : undefined,
  });

  const {
    data: tasksData,
    isLoading: tasksLoading,
    error: tasksError,
  } = useTasks();
  const {
    data: dashboardStats,
    isLoading: statsLoading,
    error: statsError,
  } = useDashboardStats();

  const createContactMutation = useCreateContact();
  const createTaskMutation = useCreateTask();
  const updateContactMutation = useUpdateContact();
  const deleteContactMutation = useDeleteContact();
  const deleteTaskMutation = useDeleteTask();
  const updateTaskMutation = useUpdateTask();

  // Transform API data - KEEP IDs AS STRINGS
  const contacts =
    contactsData?.data
      ?.map((contact: any) => {
        const id = contact.id || contact._id?.toString();

        if (!id) {
          console.error("Contact missing ID:", contact);
          return null;
        }

        return {
          ...contact,
          id: id,
          _id: undefined,
        };
      })
      .filter(Boolean) || [];

  const tasks =
    tasksData?.data
      ?.map((task: any) => {
        const id = task.id || task._id?.toString();

        if (!id) {
          console.error("Task missing ID:", task);
          return null;
        }

        return {
          ...task,
          id: id,
          contactId: task.contactId as string,
          _id: undefined,
        };
      })
      .filter(Boolean) || [];
  const LoadingSpinner = () => (
    <div className="flex justify-center items-center p-8">
      <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
    </div>
  );

  const ErrorMessage = ({ message }: { message: string }) => (
    <div className="bg-red-50 border border-red-200 rounded-lg p-4 m-6">
      <p className="text-red-800">Error: {message}</p>
    </div>
  );

  const Dashboard: React.FC = () => {
    const todayString = new Date().toISOString().split("T")[0];
    const todaysTasks = tasks.filter(
      (task: any) => task.dueDate === todayString
    );
    const recentContacts = [...contacts].reverse().slice(0, 3);

    if (statsLoading) return <LoadingSpinner />;
    if (statsError)
      return <ErrorMessage message="Failed to load dashboard statistics" />;

    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <button
            onClick={() => setShowContactForm(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors"
          >
            <Plus size={16} />
            Add Contact
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="text-blue-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Contacts</p>
                <p className="text-2xl font-bold text-gray-900">
                  {dashboardStats?.totalContacts || contacts.length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Target className="text-green-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Active Leads</p>
                <p className="text-2xl font-bold text-gray-900">
                  {dashboardStats?.activeLeads ||
                    contacts.filter((c) => c.status === "In Progress").length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <CheckSquare className="text-orange-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Pending Tasks</p>
                <p className="text-2xl font-bold text-gray-900">
                  {dashboardStats?.pendingTasks ||
                    tasks.filter((t) => t.status === "pending").length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <DollarSign className="text-purple-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Pipeline Value</p>
                <p className="text-2xl font-bold text-gray-900">
                  $
                  {dashboardStats?.pipelineValue?.toLocaleString() ||
                    contacts
                      .reduce((sum, c) => sum + (c.value || 0), 0)
                      .toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">
                Today's Tasks
              </h2>
              <button
                onClick={() => setShowTaskForm(true)}
                className="text-blue-600 hover:text-blue-700"
              >
                <Plus size={16} />
              </button>
            </div>
            <div className="space-y-3">
              {todaysTasks.length > 0 ? (
                todaysTasks.map((task: any) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                  >
                    <div
                      className={`w-2 h-2 rounded-full ${
                        task.priority === "high"
                          ? "bg-red-500"
                          : task.priority === "medium"
                          ? "bg-yellow-500"
                          : "bg-green-500"
                      }`}
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {task.title}
                      </p>
                      <p className="text-xs text-gray-600">
                        Due: {task.dueDate}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500">No tasks due today.</p>
              )}
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Recent Activity
            </h2>
            <div className="space-y-3">
              {recentContacts.map((contact: any) => (
                <div
                  key={contact.id}
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                >
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <User size={14} className="text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {contact.name}
                    </p>
                    <p className="text-xs text-gray-600">
                      Last contact: {contact.lastContact}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${
                      contact.status === "New"
                        ? "bg-blue-100 text-blue-800"
                        : contact.status === "In Progress"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-green-100 text-green-800"
                    }`}
                  >
                    {contact.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const Contacts: React.FC = () => {
    if (contactsLoading) return <LoadingSpinner />;
    if (contactsError)
      return <ErrorMessage message="Failed to load contacts" />;

    const filteredContacts = contacts.filter((contact: any) => {
      const matchesSearch =
        searchQuery === "" ||
        contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        contact.company?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        contact.email.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilter =
        filterStatus === "all" || contact.status === filterStatus;
      return matchesSearch && matchesFilter;
    });

    const handleDeleteContact = async (id: string) => {
      if (window.confirm("Are you sure you want to delete this contact?")) {
        try {
          await deleteContactMutation.mutateAsync(id);
        } catch (error) {
          console.error("Failed to delete contact:", error);
        }
      }
    };

    return (
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Contacts</h1>
          <button
            onClick={() => setShowContactForm(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors"
          >
            <Plus size={16} />
            Add Contact
          </button>
        </div>

        <div className="flex gap-4 mb-6">
          <div className="relative flex-1">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={16}
            />
            <input
              type="text"
              placeholder="Search contacts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="New">New</option>
            <option value="In Progress">In Progress</option>
            <option value="Negotiation">Negotiation</option>
            <option value="Won">Won</option>
            <option value="Lost">Lost</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredContacts.map((contact: any) => (
            <div
              key={contact.id}
              className="bg-white p-6 rounded-xl border border-gray-200 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <User size={20} className="text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {contact.name}
                    </h3>
                    <p className="text-sm text-gray-600">{contact.company}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => setSelectedContact(contact)}
                    className="text-gray-400 hover:text-blue-600 p-1"
                  >
                    <Eye size={14} />
                  </button>
                  <button
                    onClick={() => handleDeleteContact(contact.id)}
                    disabled={deleteContactMutation.isLoading}
                    className="text-gray-400 hover:text-red-600 p-1 disabled:opacity-50"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Mail size={14} />
                  {contact.email}
                </div>
                {contact.phone && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Phone size={14} />
                    {contact.phone}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <span
                  className={`px-2 py-1 text-xs rounded-full ${
                    contact.status === "New"
                      ? "bg-blue-100 text-blue-800"
                      : contact.status === "In Progress"
                      ? "bg-yellow-100 text-yellow-800"
                      : contact.status === "Negotiation"
                      ? "bg-orange-100 text-orange-800"
                      : contact.status === "Won"
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {contact.status}
                </span>
                <div className="flex gap-1">
                  {contact.tags?.slice(0, 2).map((tag: any) => (
                    <span
                      key={tag}
                      className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredContacts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">
              No contacts found matching your criteria.
            </p>
          </div>
        )}
      </div>
    );
  };

  const Pipeline: React.FC = () => {
    const stages: ContactStatus[] = [
      "New",
      "In Progress",
      "Negotiation",
      "Won",
      "Lost",
    ];

    const handleStageChange = async (
      contactId: string,
      newStatus: ContactStatus
    ) => {
      // Validate contact ID
      if (!contactId || contactId === "undefined" || contactId === "null") {
        console.error("Invalid contact ID received:", contactId);
        alert(
          "Error: Contact ID is missing. Please refresh the page and try again."
        );
        return;
      }

      console.log("Updating contact status:", { contactId, newStatus });

      try {
        await updateContactMutation.mutateAsync({
          id: contactId,
          data: { status: newStatus },
        });

        console.log("Status updated successfully");
      } catch (error) {
        console.error("Failed to update contact status:", error);
      }
    };

    if (contactsLoading) return <LoadingSpinner />;

    return (
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Pipeline</h1>
          <button
            onClick={() => setShowContactForm(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors"
          >
            <Plus size={16} />
            Add Lead
          </button>
        </div>

        <div className="flex gap-6 overflow-x-auto pb-4">
          {stages.map((stage) => (
            <div key={stage} className="flex-shrink-0 w-80">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">{stage}</h3>
                  <span className="bg-gray-200 text-gray-700 px-2 py-1 rounded-full text-sm">
                    {contacts.filter((c) => c.status === stage).length}
                  </span>
                </div>
                <div className="space-y-3">
                  {contacts
                    .filter((contact) => contact.status === stage)
                    .map((contact) => {
                      if (!contact.id) {
                        console.error(
                          "Contact without ID in pipeline:",
                          contact
                        );
                        return null;
                      }

                      return (
                        <div
                          key={contact.id}
                          className="bg-white p-4 rounded-lg border border-gray-200 cursor-pointer hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="font-medium text-gray-900">
                              {contact.name}
                            </h4>
                            <div className="flex gap-1">
                              <select
                                value={contact.status}
                                onChange={(e) => {
                                  console.log("🔍 Dropdown change:", {
                                    contactId: contact.id,
                                    newStatus: e.target.value,
                                    fullContact: contact,
                                  });

                                  handleStageChange(
                                    contact.id,
                                    e.target.value as ContactStatus
                                  );
                                }}
                                disabled={updateContactMutation.isLoading}
                                className="text-xs border border-gray-200 rounded px-1 py-0.5 bg-white"
                              >
                                {stages.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">
                            {contact.company}
                          </p>
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-green-600">
                              ${contact.value?.toLocaleString() || "0"}
                            </span>
                            <div className="flex gap-1">
                              {contact.tags?.slice(0, 2).map((tag: any) => (
                                <span
                                  key={tag}
                                  className="px-1 py-0.5 text-xs bg-blue-100 text-blue-700 rounded"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    })
                    .filter(Boolean)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const Tasks: React.FC = () => {
    const { toast } = useToast();

    const [tasks, setTasks] = useState<Task[]>([]);
    const [userId, setUserId] = useState<string | null>(null);
    const [serverId, setServerId] = useState<string | null>(null);
    const [newTask, setNewTask] = useState<{
      title: string;
      description: string;
      priority: "low" | "medium" | "high";
      dueDate: string;
      timeSpent: number;
    }>({
      title: "",
      description: "",
      priority: "medium",
      dueDate: "",
      timeSpent: 0,
    });
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

    const [reportDates, setReportDates] = useState({
      startDate: "",
      endDate: "",
    });
    const [filteredReportTasks, setFilteredReportTasks] = useState<Task[]>([]);
    const [taskEdits, setTaskEdits] = useState<
      Record<string, { description?: string; timeSpent?: number }>
    >({});
    const [reportOpen, setReportOpen] = useState(false);
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [role, setRole] = useState("Developer");
    const [reportContent, setReportContent] = useState("");
    const [loadingTasks, setLoadingTasks] = useState(false);
    const [savedReports, setSavedReports] = useState<string[]>([]);
    const [selectedReportKey, setSelectedReportKey] = useState<string>("");
    const addTaskk = async () => {
      if (!newTask.title.trim()) {
        toast({
          title: "Error",
          description: "Task title is required",
          variant: "destructive",
        });
        return;
      }
      if (!userId) {
        toast({
          title: "Error",
          description: "User ID missing",
          variant: "destructive",
        });
        return;
      }
      try {
        const res = await axios.post(`${API}/addtask/${userId}`, {
          title: newTask.title,
          desc: newTask.description,
          priority: newTask.priority,
          dueDate: newTask.dueDate || null,
          timeSpent: newTask.timeSpent,
        });
        if (res.data.success) {
          const t = res.data.task;
          setTasks((prev) => [
            {
              id: t._id,
              title: t.title,
              description: t.description,
              status: t.status ?? "pending",
              priority: t.priority,
              dueDate: t.dueDate
                ? new Date(t.due_date).toISOString().split("T")[0]
                : "",
              timeSpent: t.timeSpent,
              createdAt: t.createdAt,
            },
            ...prev,
          ]);
          setNewTask({
            title: "",
            description: "",
            priority: "medium",
            dueDate: "",
            timeSpent: 0,
          });
          setIsAddDialogOpen(false);
          toast({ title: "Success", description: "Task added" });
        }
      } catch {
        toast({
          title: "Error",
          description: "Failed to add task",
          variant: "destructive",
        });
      }
    };
    useEffect(() => {
      const params = new URLSearchParams(window.location.search);
      const uid = params.get("userid");
      const sid = params.get("serverid");
      if (uid) setUserId(uid);
      else toast({ title: "Warning", description: "User ID not found in URL" });
      if (sid) setServerId(sid);
      else
        toast({ title: "Warning", description: "Server ID not found in URL" });
    }, []);
    useEffect(() => {
      setReportContent((current) => {
        if (!current) return current;
        const newStartLine = `startdate: ${startDate || ""}`;
        const newEndLine = `enddate: ${endDate || ""}`;
        const updated = current
          .replace(/^startdate:.*$/m, newStartLine)
          .replace(/^enddate:.*$/m, newEndLine);

        return updated;
      });
    }, [startDate, endDate]);

    useEffect(() => {
      if (!userId) return;
      axios
        .get(`${API}/getTasks/${userId}`)
        .then((res) => {
          const data = res.data;
          const raw = data?.user?.todos || [];
          const formatted = raw.map((t: any) => ({
            id: t._id,
            title: t.title,
            description: t.description,
            status: t.status ?? (t.completed ? "completed" : "pending"),
            priority: t.priority ?? "medium",
            dueDate: t.dueDate
              ? new Date(t.dueDate).toISOString().split("T")[0]
              : "",
            timeSpent: t.timeSpent ?? 0,
            createdAt: t.createdAt,
          }));
          setTasks(formatted);
        })
        .catch(() =>
          toast({
            title: "Error",
            description: "Failed to fetch tasks",
            variant: "destructive",
          })
        );
    }, [userId, toast]);

    const addTask = async () => {
      if (!newTask.title.trim()) {
        toast({
          title: "Error",
          description: "Task title is required",
          variant: "destructive",
        });
        return;
      }
      if (!userId) {
        toast({
          title: "Error",
          description: "User ID missing",
          variant: "destructive",
        });
        return;
      }
      try {
        const res = await axios.post(`${API}/addtask/${userId}`, {
          title: newTask.title,
          desc: newTask.description,
          priority: newTask.priority,
          dueDate: newTask.dueDate || null,
          timeSpent: newTask.timeSpent,
        });
        if (res.data.success) {
          const t = res.data.task;
          setTasks((prev) => [
            {
              id: t._id,
              title: t.title,
              description: t.description,
              status: t.status ?? "pending",
              priority: t.priority,
              dueDate: t.dueDate
                ? new Date(t.due_date).toISOString().split("T")[0]
                : "",
              timeSpent: t.timeSpent,
              createdAt: t.createdAt,
            },
            ...prev,
          ]);
          setNewTask({
            title: "",
            description: "",
            priority: "medium",
            dueDate: "",
            timeSpent: 0,
          });
          setIsAddDialogOpen(false);
          toast({ title: "Success", description: "Task added" });
        }
      } catch {
        toast({
          title: "Error",
          description: "Failed to add task",
          variant: "destructive",
        });
      }
    };
    const updateTaskField = async (
      taskId: string,
      field: keyof Omit<Task, "id" | "title" | "description" | "createdAt">,
      value: any
    ) => {
      if (!userId) {
        toast({
          title: "Error",
          description: "User ID missing",
          variant: "destructive",
        });
        return;
      }
      setTasks((p) =>
        p.map((t) => (t.id === taskId ? { ...t, [field]: value } : t))
      );
      setFilteredReportTasks((p) =>
        p.map((t) => (t.id === taskId ? { ...t, [field]: value } : t))
      );
      try {
        await axios.post(`${API}/updateTask`, {
          userId,
          taskId,
          [field]: value,
        });
        toast({ title: "Success", description: "Task updated" });
      } catch {
        toast({
          title: "Error",
          description: "Failed to update task",
          variant: "destructive",
        });
      }
    };

    const stats = (() => {
      const list = filteredReportTasks.length ? filteredReportTasks : tasks;
      const total = list.length;
      const completed = list.filter((t) => t.status === "completed").length;
      const inProgress = list.filter((t) => t.status === "in-progress").length;
      const pending = list.filter((t) => t.status === "pending").length;
      const totalHours = list.reduce((acc, t) => acc + t.timeSpent, 0);
      return {
        total,
        completed,
        inProgress,
        pending,
        totalHours,
        completionRate:
          total > 0 ? ((completed / total) * 100).toFixed(1) : "0",
      };
    })();

    const openReport = () => {
      const template = `startdate: ${startDate}
enddate: ${endDate}
name/userid: ${userId ?? ""}
role: ${role}

Task:

`;
      setReportContent(template);
      setReportOpen(true);
    };

    const fetchTasksForReport = async () => {
      if (!userId) return alert("No user ID");
      if (!startDate || !endDate) return alert("Set start and end dates");
      setLoadingTasks(true);
      try {
        const res = await axios.get(`${API}/getTasks/${userId}`);
        const allTasks = res.data.user?.todos || [];
        const filtered = allTasks.filter((t: any) => {
          if (!t.dueDate) return false;
          const due = new Date(t.dueDate).setHours(0, 0, 0, 0);
          const sd = new Date(startDate).setHours(0, 0, 0, 0);
          const ed = new Date(endDate).setHours(0, 0, 0, 0);
          return due >= sd && due <= ed;
        });
        let taskText = filtered
          .map(
            (t: any, idx: number) =>
              `${idx + 1}. Title: ${t.title}
   Description: ${t.description}
   Status: ${t.status}
   Priority: ${t.priority}
   Due Date: ${t.dueDate ? new Date(t.dueDate).toISOString().split("T")[0] : ""}
   Time Spent: ${t.timeSpent}h
`
          )
          .join("\n");
        // Insert tasks into content
        const hdrIdx = reportContent.indexOf("Task:");
        if (hdrIdx !== -1) {
          setReportContent(
            reportContent.slice(0, hdrIdx + 5) + "\n\n" + taskText
          );
        } else setReportContent((r) => r + "\n" + taskText);
      } catch {
        alert("Task fetch failed");
      } finally {
        setLoadingTasks(false);
      }
    };
    const loadSavedReports = async () => {
      if (!userId) {
        toast({
          title: "Error",
          description: "User ID is missing",
          variant: "destructive",
        });
        return;
      }
      if (!serverId) {
        toast({
          title: "Error",
          description: "Server ID is missing",
          variant: "destructive",
        });
        return;
      }
      try {
        const res = await axios.get(`${API}/api/workreports`, {
          params: { userId, serverId },
        });
        if (res.data.success) {
          setSavedReports(res.data.reports || []);
          toast({ title: "Success", description: "Reports loaded" });
        } else {
          toast({
            title: "Error",
            description: "Failed to load reports",
            variant: "destructive",
          });
        }
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to load reports",
          variant: "destructive",
        });
      }
    };

    // Load content of a selected report by its S3 key
    const loadReportContent = async (key: string) => {
      if (!key) return;
      try {
        const res = await axios.get(`${API}/api/workreports/content`, {
          params: { key },
        });
        if (res.data.success) {
          setReportContent(res.data.content ?? "");
          toast({
            title: "Success",
            description: `Loaded report: ${key.split("/").pop()}`,
          });
        } else {
          toast({
            title: "Error",
            description: "Failed to load report content",
            variant: "destructive",
          });
        }
      } catch {
        toast({
          title: "Error",
          description: "Failed to load report content",
          variant: "destructive",
        });
      }
    };

    // Save edited report content to backend as file upload
    const saveReportToBackend = async () => {
      if (!userId) {
        toast({
          title: "Error",
          description: "Cannot save without User ID",
          variant: "destructive",
        });
        return;
      }
      if (!serverId) {
        toast({
          title: "Error",
          description: "Cannot save without Server ID",
          variant: "destructive",
        });
        return;
      }
      if (!reportContent.trim()) {
        toast({
          title: "Error",
          description: "Report content is empty",
          variant: "destructive",
        });
        return;
      }

      const filename = `work_report_${userId}_${new Date().toISOString()}.txt`;
      const blob = new Blob([reportContent], { type: "text/plain" });
      const file = new File([blob], filename, { type: "text/plain" });

      const formData = new FormData();
      formData.append("file", file);
      formData.append("userId", userId);
      formData.append("serverId", serverId);
      console.log(serverId);

      try {
        await axios.post(`${API}/api/workreports`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast({ title: "Success", description: "Report saved to backend" });
        setReportOpen(false);
        loadSavedReports();
      } catch {
        toast({
          title: "Error",
          description: "Failed to save report",
          variant: "destructive",
        });
      }
    };

    const exportReportPdf = () => {
      const doc = new jsPDF();
      doc.setFontSize(18);
      doc.text("Work Report", 14, 20);
      doc.setFontSize(12);
      reportContent.split("\n").forEach((line, i) => {
        const y = 30 + i * 7;
        if (y > 280) {
          doc.addPage();
          i = 0;
        }
        doc.text(line, 14, y);
      });
      doc.save(`Work_Report_${userId}.pdf`);
    };

    const getStatusIcon = (status: Task["status"]) => {
      switch (status) {
        case "completed":
          return <CheckCircle className="h-4 w-4 text-green-500" />;
        case "in-progress":
          return <AlertCircle className="h-4 w-4 text-blue-500" />;
        default:
          return <Circle className="h-4 w-4 text-gray-400" />;
      }
    };

    const getPriorityColor = (priority: Task["priority"]) => {
      switch (priority) {
        case "high":
          return "destructive";
        case "low":
          return "secondary";
        default:
          return "default";
      }
    };

    return (
      <div className="min-h-screen bg-white text-black">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-500 to-green-400 bg-clip-text text-transparent mb-2">
              Task Manager
            </h1>
            <p className="text-muted-foreground">
              Track your tasks and generate comprehensive work reports
            </p>
          </div>

          <Tabs defaultValue="tasks" className="space-y-6">
            <TabsList className="grid grid-cols-2 w-full max-w-md">
              <TabsTrigger value="tasks">Tasks</TabsTrigger>
              <TabsTrigger value="report">Report</TabsTrigger>
            </TabsList>

            {/* Tasks Tab */}
            <TabsContent value="tasks" className="space-y-6">
              <div className="flex justify-between items-center">
                <div className="flex gap-4">
                  <Card className="p-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-500" />
                      <span className="font-semibold">
                        {stats.completed} Completed
                      </span>
                    </div>
                  </Card>
                  <Card className="p-4">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-5 w-5 text-blue-500" />
                      <span className="font-semibold">
                        {stats.inProgress} In Progress
                      </span>
                    </div>
                  </Card>
                  <Card className="p-4">
                    <div className="flex items-center gap-2">
                      <Circle className="h-5 w-5 text-gray-400" />
                      <span className="font-semibold">
                        {stats.pending} Pending
                      </span>
                    </div>
                  </Card>
                </div>

                <Dialog
                  open={isAddDialogOpen}
                  onOpenChange={setIsAddDialogOpen}
                >
                  <DialogTrigger asChild>
                    <Button variant="default" className="animate-fade-in">
                      <Plus className="h-4 w-4 mr-2" />
                      Add
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Task</DialogTitle>
                      <DialogDescription>Create a new task</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <Label htmlFor="title">Title</Label>
                      <Input
                        id="title"
                        value={newTask.title}
                        onChange={(e) =>
                          setNewTask({ ...newTask, title: e.target.value })
                        }
                      />
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={newTask.description}
                        onChange={(e) =>
                          setNewTask({
                            ...newTask,
                            description: e.target.value,
                          })
                        }
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Priority</Label>
                          <Select
                            value={newTask.priority}
                            onValueChange={(v) =>
                              setNewTask({
                                ...newTask,
                                priority: v as "low" | "medium" | "high",
                              })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="low" className="text-black">
                                Low
                              </SelectItem>
                              <SelectItem value="medium" className="text-black">
                                Medium
                              </SelectItem>
                              <SelectItem value="high" className="text-black">
                                High
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Due Date</Label>
                          <Input
                            type="date"
                            value={newTask.dueDate}
                            onChange={(e) =>
                              setNewTask({
                                ...newTask,
                                dueDate: e.target.value,
                              })
                            }
                          />
                        </div>
                      </div>
                      <Label>Time Spent (hrs)</Label>
                      <Input
                        type="number"
                        min={0}
                        value={newTask.timeSpent}
                        onChange={(e) =>
                          setNewTask({
                            ...newTask,
                            timeSpent: Number(e.target.value) || 0,
                          })
                        }
                      />
                    </div>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => setIsAddDialogOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button onClick={addTask}>Add</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>

              <Card className="animate-fade-in">
                <CardHeader>
                  <CardTitle>All Tasks</CardTitle>
                  <CardDescription>Manage your tasks</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Status</TableHead>
                        <TableHead>Title</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Time Spent</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {tasks.map((task) => (
                        <TableRow key={task.id}>
                          <TableCell>{getStatusIcon(task.status)}</TableCell>
                          <TableCell>{task.title}</TableCell>
                          <TableCell>{task.description}</TableCell>
                          <TableCell>
                            <Badge variant={getPriorityColor(task.priority)}>
                              {task.priority}
                            </Badge>
                          </TableCell>
                          <TableCell>{task.dueDate}</TableCell>
                          <TableCell>{task.timeSpent} h</TableCell>
                          <TableCell>
                            <Select
                              value={task.status}
                              onValueChange={(val) =>
                                updateTaskField(task.id, "status", val)
                              }
                            >
                              <SelectTrigger className="bg-white">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem
                                  value="pending"
                                  className="text-black"
                                >
                                  Pending
                                </SelectItem>
                                <SelectItem
                                  value="in-progress"
                                  className="text-black"
                                >
                                  In Progress
                                </SelectItem>
                                <SelectItem
                                  value="completed"
                                  className="text-black"
                                >
                                  Completed
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="report" className="space-y-6">
              <div className="flex justify-between items-center mb-2">
                <div className="flex gap-4 items-end">
                  {/* Load Reports button */}
                  <Button
                    onClick={loadSavedReports}
                    className="bg-white text-black border border-gray-300"
                  >
                    Load Saved Reports
                  </Button>

                  {/* Select loaded Reports */}
                  {savedReports.length > 0 && (
                    <Select
                      value={selectedReportKey}
                      onValueChange={(val) => {
                        setSelectedReportKey(val);
                        loadReportContent(val);
                      }}
                    >
                      <SelectTrigger className="w-60 text-black bg-white">
                        <SelectValue placeholder="Select Report" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        {savedReports.map((key) => (
                          <SelectItem
                            key={key}
                            value={key}
                            className="text-black"
                          >
                            {key.split("/").pop()}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button
                    className="bg-white"
                    variant="outline"
                    onClick={openReport}
                  >
                    New Report
                  </Button>
                  <Dialog open={reportOpen} onOpenChange={setReportOpen}>
                    <DialogContent className="no-focus-borders bg-white max-w-[80vw] max-h-[80vh] w-[80vw] h-[80vh] flex flex-col">
                      <DialogHeader>
                        <DialogTitle className="text-black">
                          Generate Report
                        </DialogTitle>
                      </DialogHeader>
                      <div className="mb-4 flex flex-wrap gap-4 bg-white">
                        <div>
                          <Label className="text-black">Start Date</Label>
                          <Input
                            className="bg-white text-black border-0"
                            style={{ outline: "none" }}
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                          />
                        </div>
                        <div>
                          <Label className="text-black">End Date</Label>
                          <Input
                            className="bg-white text-black border-0"
                            style={{ outline: "none" }}
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                          />
                        </div>
                        <div className="flex items-end">
                          <Button
                            className="text-black focus:outline-none focus:ring-0"
                            style={{ outline: "none" }}
                            onClick={fetchTasksForReport}
                            disabled={false}
                          >
                            Fetch Tasks
                          </Button>
                        </div>
                      </div>
                      <Textarea
                        className="flex-grow font-mono text-sm bg-white text-black border-0 rounded-none focus:outline-none focus:ring-0"
                        style={{ outline: "none" }}
                        value={reportContent}
                        onChange={(e) => setReportContent(e.target.value)}
                      />
                      <DialogFooter className="flex gap-4 justify-end">
                        <Button
                          variant="outline"
                          className="focus:outline-none focus:ring-0"
                          style={{ outline: "none" }}
                          onClick={() => setReportOpen(false)}
                        >
                          Cancel
                        </Button>
                        {/* Save to backend */}
                        <Button
                          className="text-black focus:outline-none focus:ring-0"
                          style={{ outline: "none" }}
                          onClick={saveReportToBackend}
                        >
                          Save
                        </Button>
                        <Button
                          className="text-black focus:outline-none focus:ring-0"
                          style={{ outline: "none" }}
                          onClick={exportReportPdf}
                        >
                          Export
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    );
  };
  const ContactDetail: React.FC<ContactDetailProps> = ({
    contact,
    onClose,
  }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Contact Details</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        </div>
        <div className="p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <User size={24} className="text-blue-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">
                {contact.name}
              </h3>
              <p className="text-gray-600">{contact.company}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <p className="text-gray-900">{contact.email}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone
              </label>
              <p className="text-gray-900">{contact.phone || "N/A"}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <span
                className={`inline-block px-2 py-1 text-sm rounded-full ${
                  contact.status === "New"
                    ? "bg-blue-100 text-blue-800"
                    : contact.status === "In Progress"
                    ? "bg-yellow-100 text-yellow-800"
                    : contact.status === "Negotiation"
                    ? "bg-orange-100 text-orange-800"
                    : contact.status === "Won"
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {contact.status}
              </span>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Value
              </label>
              <p className="text-gray-900">
                ${contact.value?.toLocaleString() || "0"}
              </p>
            </div>
          </div>

          {contact.tags && contact.tags.length > 0 && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tags
              </label>
              <div className="flex gap-2">
                {contact.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {contact.notes && contact.notes.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">
                Notes & Activity
              </h4>
              <div className="space-y-4">
                {contact.notes.map((note) => (
                  <div
                    key={note.id}
                    className="border-l-4 border-blue-200 pl-4 py-2"
                  >
                    <p className="text-gray-900">{note.text}</p>
                    <p className="text-sm text-gray-600 mt-1">
                      {note.author} • {note.date}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const ContactForm: React.FC<FormProps> = ({ onClose }) => {
    const [formData, setFormData] = useState({
      name: "",
      company: "",
      email: "",
      phone: "",
      status: "New" as ContactStatus,
      value: "",
      tags: "",
    });
    const [validationErrors, setValidationErrors] = useState<
      Record<string, string[]>
    >({});

    const handleChange = (
      e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));

      if (validationErrors[name]) {
        setValidationErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors[name];
          return newErrors;
        });
      }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      setValidationErrors({});

      try {
        await createContactMutation.mutateAsync({
          name: formData.name,
          company: formData.company || undefined,
          email: formData.email,
          phone: formData.phone || undefined,
          status: formData.status,
          value: parseInt(formData.value) || 0,
          tags: formData.tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
          lastContact: new Date().toISOString().split("T")[0],
        });
        onClose();
      } catch (error: any) {
        console.error("Failed to create contact:", error);

        if (error.response?.status === 400 && error.response?.data?.errors) {
          setValidationErrors(error.response.data.errors);
        } else {
          alert("Failed to create contact. Please try again.");
        }
      }
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Add Contact</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X size={20} />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name *
              </label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  validationErrors.name ? "border-red-500" : "border-gray-300"
                }`}
              />
              {validationErrors.name && (
                <p className="text-red-500 text-xs mt-1">
                  {validationErrors.name.join(", ")}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Company
              </label>
              <input
                type="text"
                name="company"
                value={formData.company}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  validationErrors.company
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
              />
              {validationErrors.company && (
                <p className="text-red-500 text-xs mt-1">
                  {validationErrors.company.join(", ")}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email *
              </label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  validationErrors.email ? "border-red-500" : "border-gray-300"
                }`}
              />
              {validationErrors.email && (
                <p className="text-red-500 text-xs mt-1">
                  {validationErrors.email.join(", ")}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="New">New</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Negotiation">Negotiation</option>
                  <option value="Won">Won</option>
                  <option value="Lost">Lost</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Value ($)
                </label>
                <input
                  type="number"
                  name="value"
                  value={formData.value}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tags (comma separated)
              </label>
              <input
                type="text"
                name="tags"
                placeholder="Hot Lead, Enterprise"
                value={formData.tags}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {Object.keys(validationErrors).length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-red-800 text-sm font-medium">
                  Please fix the following errors:
                </p>
                <ul className="text-red-600 text-xs mt-1 list-disc list-inside">
                  {Object.entries(validationErrors).map(([field, errors]) =>
                    errors.map((error, index) => (
                      <li key={`${field}-${index}`}>
                        {field}: {error}
                      </li>
                    ))
                  )}
                </ul>
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={createContactMutation.isLoading}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center"
              >
                {createContactMutation.isLoading ? (
                  <>
                    <Loader2 className="animate-spin h-4 w-4 mr-2" />
                    Adding...
                  </>
                ) : (
                  "Add Contact"
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const TaskForm: React.FC<FormProps> = ({ onClose }) => {
    const [taskData, setTaskData] = useState({
      title: "",
      dueDate: "",
      priority: "medium" as TaskPriority,
      contactId: "",
      description: "",
    });

    const handleChange = (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >
    ) => {
      const { name, value } = e.target;
      setTaskData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();

      try {
        await createTaskMutation.mutateAsync({
          title: taskData.title,
          dueDate: taskData.dueDate || undefined,
          priority: taskData.priority,
          contactId: taskData.contactId || undefined,
          description: taskData.description || undefined,
          status: "pending",
        });
        onClose();
      } catch (error) {
        console.error("Failed to create task:", error);
        alert("Failed to create task. Please try again.");
      }
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl w-full max-w-md mx-4">
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Add Task</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X size={20} />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title *
              </label>
              <input
                type="text"
                name="title"
                required
                value={taskData.title}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Due Date
                </label>
                <input
                  type="date"
                  name="dueDate"
                  value={taskData.dueDate}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Priority
                </label>
                <select
                  name="priority"
                  value={taskData.priority}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Related Contact
              </label>
              <select
                name="contactId"
                value={taskData.contactId}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select a contact</option>
                {contacts.map((contact: any) => (
                  <option key={contact.id} value={contact.id}>
                    {contact.name} - {contact.company}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={taskData.description}
                onChange={handleChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={createTaskMutation.isLoading}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center"
              >
                {createTaskMutation.isLoading ? (
                  <>
                    <Loader2 className="animate-spin h-4 w-4 mr-2" />
                    Adding...
                  </>
                ) : (
                  "Add Task"
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const Navigation: React.FC = () => {
    const navItems: {
      id: ActiveTab;
      icon: React.ComponentType<any>;
      label: string;
    }[] = [
      { id: "dashboard", icon: Home, label: "Dashboard" },
      { id: "contacts", icon: Users, label: "Contacts" },
      { id: "pipeline", icon: Target, label: "Pipeline" },
      // { id: "tasks", icon: CheckSquare, label: "Tasks" },
    ];

    return (
      <>
        <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0">
          <div className="flex flex-col flex-grow pt-5 pb-4 overflow-y-auto bg-white border-r border-gray-200">
            <div className="flex items-center flex-shrink-0 px-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Target className="text-white" size={20} />
                </div>
                <span className="text-xl font-bold text-gray-900">
                  Mini CRM
                </span>
              </div>
            </div>
            <div className="mt-5 flex-grow flex flex-col">
              <nav className="flex-1 px-2 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`group w-full flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors ${
                        activeTab === item.id
                          ? "bg-blue-50 text-blue-700 border-r-2 border-blue-500"
                          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                      }`}
                    >
                      <Icon
                        className={`mr-3 flex-shrink-0 h-5 w-5 ${
                          activeTab === item.id
                            ? "text-blue-500"
                            : "text-gray-400 group-hover:text-gray-500"
                        }`}
                      />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
              <div className="flex-shrink-0 px-2 py-2">
                <button
                  onClick={() => setActiveTab("settings")}
                  className="group w-full flex items-center px-2 py-2 text-sm font-medium rounded-md text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors"
                >
                  <Settings className="mr-3 flex-shrink-0 h-5 w-5 text-gray-400 group-hover:text-gray-500" />
                  Settings
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40">
          <div className="grid grid-cols-5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex flex-col items-center justify-center py-2 px-1 ${
                    activeTab === item.id ? "text-blue-600" : "text-gray-400"
                  }`}
                >
                  <Icon size={20} />
                  <span className="text-xs mt-1">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </>
    );
  };

  const Header: React.FC = () => (
    <div className="lg:pl-64">
      <div className="sticky top-0 z-40 flex h-16 flex-shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
        <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
          <div className="flex items-center gap-x-4 lg:gap-x-6">
            <button className="relative rounded-full bg-white p-1 text-gray-400 hover:text-gray-500">
              <Bell className="h-5 w-5" />
              <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-red-500"></span>
            </button>
            <div className="hidden lg:block lg:h-6 lg:w-px lg:bg-gray-200"></div>
            <div className="flex items-center gap-x-2">
              <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                <User size={16} className="text-blue-600" />
              </div>
              <span className="hidden lg:block text-sm font-medium text-gray-900">
                Admin User
              </span>
              <ChevronDown
                size={16}
                className="hidden lg:block text-gray-400"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <Dashboard />;
      case "contacts":
        return <Contacts />;
      case "pipeline":
        return <Pipeline />;
      case "tasks":
        return <Tasks />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <Header />
      <main className="lg:pl-64 pb-20 lg:pb-0">{renderContent()}</main>

      {selectedContact && (
        <ContactDetail
          contact={selectedContact}
          onClose={() => setSelectedContact(null)}
        />
      )}
      {showContactForm && (
        <ContactForm onClose={() => setShowContactForm(false)} />
      )}
      {showTaskForm && <TaskForm onClose={() => setShowTaskForm(false)} />}

      <button
        onClick={() => setShowContactForm(true)}
        className="lg:hidden fixed bottom-20 right-4 w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg flex items-center justify-center z-30"
      >
        <Plus size={24} />
      </button>
    </div>
  );
};

const CRMApp: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <CRMAppContent />
    </QueryClientProvider>
  );
};

export default CRMApp;
