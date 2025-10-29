'use client'
import { useState, useEffect, useCallback } from 'react';
import { Table, Button, Modal, Form, Input, Popconfirm, message } from 'antd';
import { EditOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';

// --- API Simulation Functions (Replace with your actual API calls) ---
const API_BASE_URL = '/api/students';

const fetchStudents = async () => {
  // Replace this mock data with a real fetch to your GET API
  return [
    { id: 1, name: 'Alice Smith', email: 'alice.s@example.com', major: 'Computer Science' },
    { id: 2, name: 'Bob Johnson', email: 'bob.j@example.com', major: 'Mechanical Engineering' },
    { id: 3, name: 'Charlie Day', email: 'charlie.d@example.com', major: 'Business' },
  ];
};

const updateStudent = async (id, data) => {
  // Replace this simulation with a real fetch/axios PUT request
  console.log(`PUT ${API_BASE_URL}/${id} with data:`, data);
  return { success: true, message: 'Student updated successfully.' };
};

const deleteStudent = async (id) => {
  // Replace this simulation with a real fetch/axios DELETE request
  console.log(`DELETE ${API_BASE_URL}/${id}`);
  return { success: true, message: 'Student deleted successfully.' };
};
// --- End API Simulation ---

const StudentsPage = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  // Menggunakan 'isModalOpen' untuk prop 'open'
  const [isModalOpen, setIsModalOpen] = useState(false); 
  const [editingStudent, setEditingStudent] = useState(null);
  const [form] = Form.useForm();

  // 1. Data Fetching
  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchStudents(); 
      setStudents(data);
    } catch (error) {
      console.error('Error fetching students:', error);
      message.error('Failed to load student data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  // --- 2. Edit Functionality ---

  const handleEdit = (record) => {
    setEditingStudent(record);
    form.setFieldsValue(record);
    setIsModalOpen(true); 
  };

  const handleModalClose = () => {
    setIsModalOpen(false); 
    setEditingStudent(null);
    form.resetFields();
  };

  const handleEditSubmit = async (values) => {
    if (!editingStudent) return; 
    
    setLoading(true);
    try {
      const { id } = editingStudent;
      const result = await updateStudent(id, values); // Send PUT request
      
      message.success(result.message || 'Student updated!');
      setIsModalOpen(false); 
      
      await loadStudents(); // Refresh data
    } catch (error) {
      console.error('Update failed:', error);
      message.error('Update failed. Please check your network or API.');
    } finally {
      setLoading(false);
    }
  };

  // --- 3. Delete Functionality ---

  const handleDeleteConfirm = async (id) => {
    setLoading(true);
    try {
      const result = await deleteStudent(id); // Send DELETE request
      
      message.success(result.message || 'Student deleted!');
      
      await loadStudents(); // Refresh data
    } catch (error) {
      console.error('Deletion failed:', error);
      message.error('Deletion failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // --- 4. Table Columns Definition ---
  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Major', dataIndex: 'major', key: 'major' },
    {
      title: 'Action',
      key: 'action',
      width: 180,
      render: (text, record) => (
        <div style={{ display: 'flex', gap: 8 }}>
          <Button 
            icon={<EditOutlined />} 
            onClick={() => handleEdit(record)} 
            type="primary"
            ghost
          >
            Edit
          </Button>
          <Popconfirm
            title={`Delete ${record.name}?`}
            description="Are you sure you want to delete this student record?"
            onConfirm={() => handleDeleteConfirm(record.id)}
            okText="Yes, Delete"
            cancelText="No"
            placement="topLeft"
          >
            <Button icon={<DeleteOutlined />} danger>
              Delete
            </Button>
          </Popconfirm>
        </div>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>📝 Student Management System</h2>
        <Button type="primary" icon={<PlusOutlined />}>
            Add New Student
        </Button>
      </div>
      <Table 
        columns={columns} 
        dataSource={students} 
        rowKey="id" 
        loading={loading}
        pagination={{ pageSize: 10 }}
        scroll={{ x: 'max-content' }}
        bordered
      />

      {/* --- Edit Modal Form --- */}
      <Modal
        // Mengatasi 'visible' is deprecated
        open={isModalOpen} 
        title={`Edit Student: ${editingStudent?.name || ''}`}
        onCancel={handleModalClose}
        footer={null} 
        // Mengatasi 'destroyOnClose' is deprecated
        destroyOnHidden={true} 
      >
        <Form
          form={form}
          layout="vertical"
          name="edit_student_form"
          onFinish={handleEditSubmit}
        >
          <Form.Item
            name="name"
            label="Name"
            rules={[{ required: true, message: 'Please input the student\'s name!' }]}
          >
            <Input placeholder="Enter student's name" />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[{ required: true, type: 'email', message: 'Please input a valid email!' }]}
          >
            <Input placeholder="Enter student's email" />
          </Form.Item>
          <Form.Item
            name="major"
            label="Major"
            rules={[{ required: true, message: 'Please input the student\'s major!' }]}
          >
            <Input placeholder="Enter student's major" />
          </Form.Item>
          <Form.Item style={{ marginTop: 20 }}>
            <Button type="primary" htmlType="submit" loading={loading}>
              Update Student Record
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default StudentsPage;