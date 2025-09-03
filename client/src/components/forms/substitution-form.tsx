import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { toast } from "@/hooks/use-toast";
import { insertSubstitutionSchema, type SubstitutionFormData, type RentalWithDetails } from "@/types";
import { apiRequest } from "@/lib/queryClient";

interface SubstitutionFormProps {
  onSuccess?: () => void;
}

const reasonOptions = [
  { value: "defeito", label: "Defeito no equipamento" },
  { value: "manutencao", label: "Necessidade de manutenção" },
  { value: "inadequacao", label: "Equipamento inadequado para o uso" },
  { value: "avaria", label: "Avaria durante o uso" },
  { value: "upgrade", label: "Upgrade de equipamento" },
  { value: "outro", label: "Outro motivo" }
];

export function SubstitutionForm({ onSuccess }: SubstitutionFormProps) {
  const queryClient = useQueryClient();
  
  const form = useForm<SubstitutionFormData>({
    resolver: zodResolver(insertSubstitutionSchema),
    defaultValues: {
      rentalId: "",
      contractNumber: "",
      oldEquipmentPatrimony: "",
      oldEquipmentDescription: "",
      reason: "",
      requestedBy: "William Ramos", // Default user
      notes: ""
    }
  });

  // Fetch active rentals for selection
  const { data: rentals = [] } = useQuery<RentalWithDetails[]>({
    queryKey: ['/api/rentals'],
  });

  const activeRentals = rentals.filter(rental => rental.status === 'active');

  const createSubstitution = useMutation({
    mutationFn: (data: SubstitutionFormData) => 
      apiRequest('/api/substitutions', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/substitutions'] });
      toast({
        title: "Substituição registrada",
        description: "A solicitação de substituição foi registrada com sucesso.",
      });
      form.reset();
      onSuccess?.();
    },
    onError: () => {
      toast({
        title: "Erro ao registrar substituição",
        description: "Ocorreu um erro ao registrar a substituição. Tente novamente.",
        variant: "destructive",
      });
    }
  });

  const onSubmit = (data: SubstitutionFormData) => {
    createSubstitution.mutate(data);
  };

  const selectedRental = activeRentals.find(rental => rental.id === form.watch("rentalId"));

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" data-testid="substitution-form">
        {/* Step 1: Abertura da ocorrência */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
              1
            </div>
            <h3 className="text-lg font-semibold">Abertura da Ocorrência</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="rentalId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Locação Ativa *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-rental">
                        <SelectValue placeholder="Selecione a locação" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {activeRentals.map((rental) => (
                        <SelectItem key={rental.id} value={rental.id}>
                          {rental.equipment_name} - {rental.supplier_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="contractNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Número do Contrato *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Ex: CT-2024-001"
                      {...field}
                      data-testid="input-contract-number"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {selectedRental && (
            <div className="p-4 bg-muted rounded-lg">
              <h4 className="font-medium mb-2">Informações da Locação Selecionada</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><strong>Fornecedor:</strong> {selectedRental.supplier_name}</div>
                <div><strong>Equipamento:</strong> {selectedRental.equipment_name}</div>
                <div><strong>Período:</strong> {new Date(selectedRental.start_date).toLocaleDateString('pt-BR')} - {new Date(selectedRental.end_date).toLocaleDateString('pt-BR')}</div>
                <div><strong>Status:</strong> {selectedRental.status}</div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="oldEquipmentPatrimony"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Patrimônio/Etiqueta do Equipamento *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Ex: EQ-001234"
                      {...field}
                      data-testid="input-patrimony"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="requestedBy"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Solicitante *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Nome do responsável da obra"
                      {...field}
                      data-testid="input-requested-by"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="oldEquipmentDescription"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Descrição do Equipamento Atual *</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Ex: Escavadeira Hidráulica 20t"
                    {...field}
                    data-testid="input-equipment-description"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="reason"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Motivo da Substituição *</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-reason">
                      <SelectValue placeholder="Selecione o motivo" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {reasonOptions.map((reason) => (
                      <SelectItem key={reason.value} value={reason.value}>
                        {reason.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Observações Adicionais</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Detalhes adicionais sobre a substituição necessária..."
                    {...field}
                    data-testid="textarea-notes"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Information Box */}
        <div className="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-800">
          <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
            📂 Próximos Passos do Fluxo
          </h4>
          <ol className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
            <li><strong>2. Validação:</strong> Almoxarifado conferirá contrato e documentos</li>
            <li><strong>3. Entrega:</strong> Recebimento do novo equipamento da locadora</li>
            <li><strong>4. Devolução:</strong> Devolução do equipamento avariado</li>
            <li><strong>5. Histórico:</strong> Registro cronológico para auditoria</li>
            <li><strong>6. Arquivamento:</strong> Organização de todos os documentos</li>
          </ol>
        </div>

        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => onSuccess?.()}
            data-testid="button-cancel"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={createSubstitution.isPending}
            data-testid="button-submit"
          >
            {createSubstitution.isPending ? "Registrando..." : "Registrar Substituição"}
          </Button>
        </div>
      </form>
    </Form>
  );
}