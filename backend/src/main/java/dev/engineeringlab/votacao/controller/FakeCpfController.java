package dev.engineeringlab.votacao.controller;

import lombok.RequiredArgsConstructor;
import org.apache.coyote.Response;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import java.util.Random;

@RestController
@RequestMapping("/external/cpf")
@RequiredArgsConstructor
public class FakeCpfController {

    private final Random random = new Random();

    @GetMapping("/{cpf}")
    public ResponseEntity<Map<String,String>> consultarCpf(@PathVariable String cpf){
        if(cpf == null || !cpf.matches("\\d{11}")){
            return ResponseEntity.notFound().build();
        }

        Boolean podeVotar = random.nextBoolean();

        String status = podeVotar ? "ABLE_TO_VOTE" : "UNABLE_TO_VOTE";

        return ResponseEntity.ok(Map.of("status", status));
    }
}
