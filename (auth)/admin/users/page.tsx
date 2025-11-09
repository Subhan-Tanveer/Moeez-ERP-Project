'use client'

import React, { useState, useEffect } from 'react'
import { Users, Plus, Edit, Shield, UserCheck, UserX } from 'lucide-react'
import { PageLayout, PageHeader, PageSection, VStack, Card } from '@/components/design-system'
import { apiClient } from '@/lib/api/client'
import { RoleGuard } from '@/components/auth/role-guard'
import { Permission } from '@/lib/middleware/rbac.middleware'

interface User {
  id: string
  username: string
  email: string
  firstName?: string
  lastName?: string
  role: string
  isActive: boolean
  createdAt: string
}

const ROLES = [
  { value: 'USER', label: 'User', description: 'Basic user with limited access' },
  { value: 'MANAGER', label: 'Manager', description: 'Team management and reporting access' },
  { value: 'ACCOUNTANT', label: 'Accountant', description: 'Financial and accounting access' },
  { value: 'ADMIN', label: 'Admin', description: 'Full system administration access' }
]

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  const fetchUsers = async () => {
    try {
      setLoading(true)
      // Mock data for now since we don't have the API yet
      setUsers([
        {
          id: 'cmhre8xl50000suc4q9rc9hta',
          username: 'Subhan',
          email: 'aiwithsubhan@gmail.com',
          role: 'USER',
          isActive: true,
          createdAt: new Date().toISOString()
        }
      ])
    } catch (err) {
      console.error('Error fetching users:', err)
    } finally {
      setLoading(false)
    }
  }

  const updateUserRole = async (userId: string, newRole: string) => {
    // Update local state for now
    setUsers(prev => prev.map(user => 
      user.id === userId ? { ...user, role: newRole } : user
    ))
  }

  const toggleUserStatus = async (userId: string, isActive: boolean) => {
    // Update local state for now
    setUsers(prev => prev.map(user => 
      user.id === userId ? { ...user, isActive } : user
    ))
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const getRoleBadge = (role: string) => {
    const roleConfig = {
      USER: { className: 'bg-gray-100 text-gray-800', label: 'User' },
      MANAGER: { className: 'bg-blue-100 text-blue-800', label: 'Manager' },
      ACCOUNTANT: { className: 'bg-green-100 text-green-800', label: 'Accountant' },
      ADMIN: { className: 'bg-purple-100 text-purple-800', label: 'Admin' }
    }
    
    const config = roleConfig[role as keyof typeof roleConfig] || roleConfig.USER
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${config.className}`}>
        {config.label}
      </span>
    )
  }

  return (
    <RoleGuard 
      permissions={[Permission.USER_MANAGE]} 
      fallback={
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Access Denied</h3>
            <p className="text-gray-500">You don't have permission to manage users.</p>
          </div>
        </div>
      }
    >
      <PageLayout>
        <VStack gap="xl" className="py-6">
          <PageHeader 
            title="User Management"
            description="Manage user accounts and permissions"
            actions={
              <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Add User
              </button>
            }
          />

          <PageSection>
            <Card className="bg-white rounded-lg border">
              {loading ? (
                <div className="flex items-center justify-center h-64">
                  <Users className="h-8 w-8 animate-pulse mx-auto mb-4 text-blue-600" />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {users.map((user) => (
                        <tr key={user.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10">
                                <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                                  <Users className="h-5 w-5 text-gray-600" />
                                </div>
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">{user.username}</div>
                                <div className="text-sm text-gray-500">{user.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <select
                              value={user.role}
                              onChange={(e) => updateUserRole(user.id, e.target.value)}
                              className="text-sm border border-gray-300 rounded px-2 py-1"
                            >
                              {ROLES.map(role => (
                                <option key={role.value} value={role.value}>
                                  {role.label}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <button
                              onClick={() => toggleUserStatus(user.id, !user.isActive)}
                              className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${
                                user.isActive 
                                  ? 'bg-green-100 text-green-800 hover:bg-green-200' 
                                  : 'bg-red-100 text-red-800 hover:bg-red-200'
                              }`}
                            >
                              {user.isActive ? (
                                <>
                                  <UserCheck className="h-3 w-3 mr-1" />
                                  Active
                                </>
                              ) : (
                                <>
                                  <UserX className="h-3 w-3 mr-1" />
                                  Inactive
                                </>
                              )}
                            </button>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button className="text-indigo-600 hover:text-indigo-900">
                              <Edit className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </PageSection>

          <PageSection>
            <Card className="bg-white p-6 rounded-lg border">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Role Permissions</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ROLES.map(role => (
                  <div key={role.value} className="border rounded-lg p-4">
                    <div className="flex items-center mb-2">
                      {getRoleBadge(role.value)}
                    </div>
                    <p className="text-sm text-gray-600">{role.description}</p>
                  </div>
                ))}
              </div>
            </Card>
          </PageSection>
        </VStack>
      </PageLayout>
    </RoleGuard>
  )
}