import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Eye, FileText, Clock, CheckCircle, AlertCircle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { SubstitutionForm } from "@/components/forms/substitution-form";

interface Substitution {
  id: string;
  rental_id: string;
  old_equipment_patrimony: string;
  old_equipment_description: string;
  new_equipment_patrimony: string;
  new_equipment_description: string;
  reason: string;
  status: 'pending' | 'validated' | 'delivered' | 'returned' | 'completed';
  requested_by: string;
  requested_at: string;
  validated_at?: string;
  delivered_at?: string;
  returned_at?: string;
  supplier_name: string;
  contract_number: string;
  notes?: string;
}

const statusConfig = {
  pending: { label: "Solicitado", color: "bg-yellow-100 text-yellow-800", icon: Clock },
  validated: { label: "Validado", color: "bg-blue-100 text-blue-800", icon: Eye },
  delivered: { label: "Novo Entregue", color: "bg-green-100 text-green-800", icon: CheckCircle },
  returned: { label: "Antigo Devolvido", color: "bg-purple-100 text-purple-800", icon: FileText },
  completed: { label: "Concluído", color: "bg-gray-100 text-gray-800", icon: CheckCircle }
};

export default function EquipmentSubstitutions() {
  const [selectedSubstitution, setSelectedSubstitution] = useState<Substitution | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const { data: substitutions = [], isLoading } = useQuery({
    queryKey: ['/api/substitutions'],
  });

  const getStatusIcon = (status: string) => {
    const config = statusConfig[status as keyof typeof statusConfig];
    const Icon = config?.icon || AlertCircle;
    return <Icon size={16} />;
  };

  const getStatusBadge = (status: string) => {
    const config = statusConfig[status as keyof typeof statusConfig];
    return (
      <Badge variant="secondary" className={config?.color || "bg-gray-100 text-gray-800"}>
        <span className="mr-1">{getStatusIcon(status)}</span>
        {config?.label || status}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-foreground">Substituições de Equipamentos</h1>
        </div>
        <div className="grid gap-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="space-y-3">
                  <div className="h-4 bg-muted rounded w-1/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                  <div className="h-3 bg-muted rounded w-3/4"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="substitutions-page">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Substituições de Equipamentos</h1>
          <p className="text-muted-foreground mt-1">
            Controle completo do fluxo de substituições de equipamentos locados
          </p>
        </div>
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-substitution">
              <Plus className="mr-2" size={18} />
              Nova Substituição
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Registrar Nova Substituição</DialogTitle>
            </DialogHeader>
            <SubstitutionForm onSuccess={() => setIsFormOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pendentes</p>
                <p className="text-2xl font-bold text-foreground">
                  {substitutions.filter((s: Substitution) => s.status === 'pending').length}
                </p>
              </div>
              <Clock className="text-yellow-500" size={24} />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Em Processo</p>
                <p className="text-2xl font-bold text-foreground">
                  {substitutions.filter((s: Substitution) => ['validated', 'delivered', 'returned'].includes(s.status)).length}
                </p>
              </div>
              <Eye className="text-blue-500" size={24} />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Concluídas</p>
                <p className="text-2xl font-bold text-foreground">
                  {substitutions.filter((s: Substitution) => s.status === 'completed').length}
                </p>
              </div>
              <CheckCircle className="text-green-500" size={24} />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total</p>
                <p className="text-2xl font-bold text-foreground">{substitutions.length}</p>
              </div>
              <FileText className="text-muted-foreground" size={24} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Substitutions List */}
      <div className="space-y-4">
        {substitutions.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <FileText className="mx-auto mb-4 text-muted-foreground" size={48} />
              <h3 className="text-lg font-medium text-foreground mb-2">
                Nenhuma substituição registrada
              </h3>
              <p className="text-muted-foreground mb-4">
                Comece registrando sua primeira substituição de equipamento.
              </p>
              <Button onClick={() => setIsFormOpen(true)} data-testid="button-first-substitution">
                <Plus className="mr-2" size={18} />
                Registrar Primeira Substituição
              </Button>
            </CardContent>
          </Card>
        ) : (
          substitutions.map((substitution: Substitution) => (
            <Card key={substitution.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="text-lg font-semibold text-foreground">
                        Contrato: {substitution.contract_number}
                      </h3>
                      {getStatusBadge(substitution.status)}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div className="space-y-2">
                        <h4 className="font-medium text-sm text-muted-foreground">EQUIPAMENTO ANTIGO</h4>
                        <p className="text-sm">
                          <strong>Patrimônio:</strong> {substitution.old_equipment_patrimony}
                        </p>
                        <p className="text-sm">{substitution.old_equipment_description}</p>
                      </div>
                      
                      <div className="space-y-2">
                        <h4 className="font-medium text-sm text-muted-foreground">EQUIPAMENTO NOVO</h4>
                        <p className="text-sm">
                          <strong>Patrimônio:</strong> {substitution.new_equipment_patrimony || "Aguardando..."}
                        </p>
                        <p className="text-sm">{substitution.new_equipment_description || "Aguardando entrega..."}</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-muted-foreground">
                      <div>
                        <strong>Fornecedor:</strong> {substitution.supplier_name}
                      </div>
                      <div>
                        <strong>Motivo:</strong> {substitution.reason}
                      </div>
                      <div>
                        <strong>Solicitante:</strong> {substitution.requested_by}
                      </div>
                    </div>

                    {substitution.notes && (
                      <div className="mt-3 p-3 bg-muted rounded-lg">
                        <p className="text-sm"><strong>Observações:</strong> {substitution.notes}</p>
                      </div>
                    )}
                  </div>
                  
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setSelectedSubstitution(substitution)}
                    data-testid={`button-view-${substitution.id}`}
                  >
                    <Eye className="mr-2" size={16} />
                    Detalhes
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Detailed View Modal */}
      {selectedSubstitution && (
        <Dialog open={!!selectedSubstitution} onOpenChange={() => setSelectedSubstitution(null)}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>
                Detalhes da Substituição - Contrato {selectedSubstitution.contract_number}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              {/* Timeline */}
              <div className="space-y-4">
                <h4 className="font-semibold">Fluxo da Substituição</h4>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                      <Clock size={16} className="text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium">1. Solicitação Aberta</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(selectedSubstitution.requested_at).toLocaleString('pt-BR')} por {selectedSubstitution.requested_by}
                      </p>
                    </div>
                  </div>
                  
                  {selectedSubstitution.validated_at && (
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                        <Eye size={16} className="text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium">2. Validação do Almoxarifado</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(selectedSubstitution.validated_at).toLocaleString('pt-BR')}
                        </p>
                      </div>
                    </div>
                  )}
                  
                  {selectedSubstitution.delivered_at && (
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                        <CheckCircle size={16} className="text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium">3. Novo Equipamento Entregue</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(selectedSubstitution.delivered_at).toLocaleString('pt-BR')}
                        </p>
                      </div>
                    </div>
                  )}
                  
                  {selectedSubstitution.returned_at && (
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                        <FileText size={16} className="text-purple-600" />
                      </div>
                      <div>
                        <p className="font-medium">4. Equipamento Antigo Devolvido</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(selectedSubstitution.returned_at).toLocaleString('pt-BR')}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}