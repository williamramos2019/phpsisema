<?php
require_once '../config/database.php';
require_once '../config/cors.php';

// Get the HTTP method and decode input
$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

try {
    $pdo = getConnection();

    switch ($method) {
        case 'GET':
            // Get all substitutions with related data
            $stmt = $pdo->query("
                SELECT 
                    s.*,
                    r.equipment_name,
                    r.start_date as rental_start,
                    r.end_date as rental_end,
                    sup.name as supplier_name,
                    sup.email as supplier_email
                FROM equipment_substitutions s
                LEFT JOIN rentals r ON s.rental_id = r.id
                LEFT JOIN suppliers sup ON r.supplier_id = sup.id
                ORDER BY s.created_at DESC
            ");
            
            $substitutions = [];
            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                $substitutions[] = [
                    'id' => $row['id'],
                    'rental_id' => $row['rental_id'],
                    'contract_number' => $row['contract_number'],
                    'supplier_name' => $row['supplier_name'],
                    'supplier_email' => $row['supplier_email'],
                    'old_equipment_patrimony' => $row['old_equipment_patrimony'],
                    'old_equipment_description' => $row['old_equipment_description'],
                    'new_equipment_patrimony' => $row['new_equipment_patrimony'],
                    'new_equipment_description' => $row['new_equipment_description'],
                    'reason' => $row['reason'],
                    'status' => $row['status'],
                    'requested_by' => $row['requested_by'],
                    'requested_at' => $row['requested_at'],
                    'validated_at' => $row['validated_at'],
                    'validated_by' => $row['validated_by'],
                    'delivered_at' => $row['delivered_at'],
                    'delivered_by' => $row['delivered_by'],
                    'returned_at' => $row['returned_at'],
                    'returned_by' => $row['returned_by'],
                    'notes' => $row['notes'],
                    'documents' => $row['documents'],
                    'created_at' => $row['created_at'],
                    'updated_at' => $row['updated_at']
                ];
            }
            
            echo json_encode($substitutions);
            break;

        case 'POST':
            // Create new substitution
            if (!$input) {
                http_response_code(400);
                echo json_encode(['error' => 'Invalid JSON data']);
                break;
            }

            // Validate required fields
            $required = ['rentalId', 'contractNumber', 'oldEquipmentPatrimony', 'oldEquipmentDescription', 'reason', 'requestedBy'];
            foreach ($required as $field) {
                if (empty($input[$field])) {
                    http_response_code(400);
                    echo json_encode(['error' => "Field $field is required"]);
                    exit;
                }
            }

            // Insert substitution
            $stmt = $pdo->prepare("
                INSERT INTO equipment_substitutions (
                    rental_id,
                    contract_number, 
                    old_equipment_patrimony,
                    old_equipment_description,
                    reason,
                    status,
                    requested_by,
                    requested_at,
                    notes,
                    created_at
                ) VALUES (?, ?, ?, ?, ?, 'pending', ?, NOW(), ?, NOW())
            ");

            $success = $stmt->execute([
                $input['rentalId'],
                $input['contractNumber'],
                $input['oldEquipmentPatrimony'],
                $input['oldEquipmentDescription'],
                $input['reason'],
                $input['requestedBy'],
                $input['notes'] ?? null
            ]);

            if ($success) {
                echo json_encode([
                    'success' => true,
                    'id' => $pdo->lastInsertId(),
                    'message' => 'Substituição registrada com sucesso'
                ]);
            } else {
                http_response_code(500);
                echo json_encode(['error' => 'Failed to create substitution']);
            }
            break;

        case 'PUT':
            // Update substitution status/details
            if (!$input || !isset($input['id'])) {
                http_response_code(400);
                echo json_encode(['error' => 'ID is required']);
                break;
            }

            $updateFields = [];
            $params = [];
            
            // Allow updating specific fields based on workflow step
            $allowedFields = [
                'status', 'new_equipment_patrimony', 'new_equipment_description',
                'validated_at', 'validated_by', 'delivered_at', 'delivered_by',
                'returned_at', 'returned_by', 'notes', 'documents'
            ];

            foreach ($allowedFields as $field) {
                if (isset($input[$field])) {
                    $updateFields[] = "$field = ?";
                    $params[] = $input[$field];
                }
            }

            if (!empty($updateFields)) {
                $updateFields[] = "updated_at = NOW()";
                $params[] = $input['id'];
                
                $stmt = $pdo->prepare("
                    UPDATE equipment_substitutions 
                    SET " . implode(', ', $updateFields) . "
                    WHERE id = ?
                ");

                if ($stmt->execute($params)) {
                    echo json_encode(['success' => true, 'message' => 'Substituição atualizada']);
                } else {
                    http_response_code(500);
                    echo json_encode(['error' => 'Failed to update substitution']);
                }
            } else {
                http_response_code(400);
                echo json_encode(['error' => 'No valid fields to update']);
            }
            break;

        case 'DELETE':
            if (!isset($_GET['id'])) {
                http_response_code(400);
                echo json_encode(['error' => 'ID is required']);
                break;
            }

            $stmt = $pdo->prepare("DELETE FROM equipment_substitutions WHERE id = ?");
            
            if ($stmt->execute([$_GET['id']])) {
                echo json_encode(['success' => true, 'message' => 'Substituição removida']);
            } else {
                http_response_code(500);
                echo json_encode(['error' => 'Failed to delete substitution']);
            }
            break;

        default:
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
            break;
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Server error: ' . $e->getMessage()]);
}
?>